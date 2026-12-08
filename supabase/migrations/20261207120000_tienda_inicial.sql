-- =====================================================================
-- Surticarnes Mirador San Diego — tablas iniciales de la tienda
-- =====================================================================
-- Tablas: perfiles, productos, pedidos y pedido_items.
-- Reglas del negocio (CLAUDE.md, sección 2):
--   * El catálogo lo ve cualquiera; pedir exige cuenta y sesión.
--   * Venta desde media libra: las cantidades se guardan en «medias» (1 = 0,5 lb).
--   * El total lo calcula el SERVIDOR con los precios de la base (función crear_pedido).
--   * Solo el servidor marca «pagado» (función de pago, cuando se elija la pasarela).
--   * Un solo administrador (perfiles.es_admin) maneja productos y estados.
-- Basado en supabase/MODELO-TABLA-SEGURA.sql: revoke all primero, luego lo mínimo.

-- ---------------------------------------------------------------------
-- 1) Perfiles: un perfil por cada cuenta (se crea solo al registrarse)
-- ---------------------------------------------------------------------
create table public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '' check (char_length(nombre) <= 100),
  celular    text check (celular is null or celular ~ '^3[0-9]{9}$'),
  es_admin   boolean not null default false,
  creado_en  timestamptz not null default now()
);

revoke all on public.perfiles from anon, authenticated;
grant select on public.perfiles to authenticated;
-- El cliente solo puede cambiar su nombre y celular; nunca es_admin.
grant update (nombre, celular) on public.perfiles to authenticated;

alter table public.perfiles enable row level security;

-- ¿Quien llama es el administrador? «security definer» para poder leer perfiles sin
-- quedar atrapado en las mismas políticas que la usan.
create function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.es_admin from public.perfiles p where p.id = (select auth.uid())),
    false
  );
$$;
revoke all on function public.es_admin() from public, anon, authenticated;
grant execute on function public.es_admin() to authenticated;

create policy "cliente lee su perfil y admin lee todos" on public.perfiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.es_admin()));

create policy "cliente cambia su perfil" on public.perfiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Al registrarse, se crea el perfil con el nombre y el celular del formulario.
-- Lo que no cumpla el formato se guarda vacío (el cliente lo completa en «Mis datos»).
create function public.crear_perfil_nuevo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre  text := left(btrim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), 100);
  v_celular text := regexp_replace(coalesce(new.raw_user_meta_data ->> 'celular', ''), '[^0-9]', '', 'g');
begin
  insert into public.perfiles (id, nombre, celular)
  values (new.id, v_nombre, case when v_celular ~ '^3[0-9]{9}$' then v_celular end);
  return new;
end $$;
revoke all on function public.crear_perfil_nuevo() from public, anon, authenticated;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_nuevo();

-- ---------------------------------------------------------------------
-- 2) Productos: el catálogo
-- ---------------------------------------------------------------------
create table public.productos (
  id             uuid primary key default gen_random_uuid(),
  nombre         text not null check (char_length(btrim(nombre)) between 2 and 80),
  categoria      text not null check (char_length(btrim(categoria)) between 2 and 40),
  descripcion    text not null default '' check (char_length(descripcion) <= 300),
  precio_libra   integer not null check (precio_libra between 100 and 2000000),
  disponible     boolean not null default true,   -- false = «Agotado» (se ve, no se pide)
  visible        boolean not null default true,   -- false = oculto del catálogo
  foto_url       text check (foto_url is null or foto_url ~ '^https://'),
  orden          integer not null default 0,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

revoke all on public.productos from anon, authenticated;
grant select on public.productos to anon, authenticated;
grant insert (nombre, categoria, descripcion, precio_libra, disponible, visible, foto_url, orden),
      update (nombre, categoria, descripcion, precio_libra, disponible, visible, foto_url, orden),
      delete
  on public.productos to authenticated;

alter table public.productos enable row level security;

-- Dos políticas de lectura: el visitante no puede usar es_admin() (no tiene permiso, a
-- propósito), así que solo ve lo visible; con sesión, el administrador ve también lo oculto.
create policy "visitante ve el catalogo" on public.productos
  for select to anon
  using (visible);

create policy "cliente ve el catalogo y admin todo" on public.productos
  for select to authenticated
  using (visible or (select public.es_admin()));

create policy "admin crea productos" on public.productos
  for insert to authenticated with check ((select public.es_admin()));

create policy "admin cambia productos" on public.productos
  for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

create policy "admin borra productos" on public.productos
  for delete to authenticated using ((select public.es_admin()));

-- La fecha de cambio la pone el servidor.
create function public.marcar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end $$;
revoke all on function public.marcar_actualizado() from public, anon, authenticated;

create trigger productos_actualizado
  before update on public.productos
  for each row execute function public.marcar_actualizado();

-- ---------------------------------------------------------------------
-- 3) Pedidos y sus productos
-- ---------------------------------------------------------------------
create table public.pedidos (
  id               bigint generated always as identity primary key,  -- número de pedido
  cliente_id       uuid not null references public.perfiles (id) on delete restrict,
  estado           text not null default 'esperando_pago'
                   check (estado in ('esperando_pago', 'pagado', 'listo', 'entregado', 'cancelado')),
  total            integer not null check (total > 0),
  indicaciones     text not null default '' check (char_length(indicaciones) <= 300),
  referencia_pago  text,
  creado_en        timestamptz not null default now(),
  pagado_en        timestamptz,
  listo_en         timestamptz,
  entregado_en     timestamptz,
  cancelado_en     timestamptz
);
create index pedidos_cliente_idx on public.pedidos (cliente_id);
create index pedidos_estado_idx on public.pedidos (estado, creado_en);

create table public.pedido_items (
  id               bigint generated always as identity primary key,
  pedido_id        bigint not null references public.pedidos (id) on delete cascade,
  producto_id      uuid references public.productos (id) on delete set null,
  nombre_producto  text not null,               -- copia del nombre al momento de pedir
  precio_libra     integer not null check (precio_libra > 0),  -- copia del precio del momento
  medias           integer not null check (medias between 1 and 40),  -- 0,5 lb a 20 lb
  subtotal         integer not null check (subtotal > 0)
);
create index pedido_items_pedido_idx on public.pedido_items (pedido_id);

-- Nadie escribe pedidos directamente: solo por las funciones de abajo.
revoke all on public.pedidos, public.pedido_items from anon, authenticated;
grant select on public.pedidos, public.pedido_items to authenticated;

alter table public.pedidos enable row level security;
alter table public.pedido_items enable row level security;

create policy "cliente ve sus pedidos y admin todos" on public.pedidos
  for select to authenticated
  using (cliente_id = (select auth.uid()) or (select public.es_admin()));

create policy "cliente ve sus productos pedidos y admin todos" on public.pedido_items
  for select to authenticated
  using (
    (select public.es_admin())
    or exists (
      select 1 from public.pedidos p
      where p.id = pedido_id and p.cliente_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------
-- 4) Crear un pedido: el servidor valida y calcula el total
-- ---------------------------------------------------------------------
-- Recibe solo [{ "producto_id": "...", "medias": 3 }, ...] y las indicaciones.
-- Los precios salen de la tabla productos; lo que mande el navegador como precio se ignora.
create function public.crear_pedido(p_items jsonb, p_indicaciones text default '')
returns table (pedido_id bigint, total integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cliente  uuid := auth.uid();
  v_perfil   public.perfiles%rowtype;
  v_item     jsonb;
  v_producto public.productos%rowtype;
  v_medias   integer;
  v_total    integer := 0;
  v_pedido   bigint;
  v_vistos   uuid[] := '{}';
begin
  if v_cliente is null then
    raise exception 'Debes iniciar sesión para hacer un pedido.' using errcode = '42501';
  end if;

  select * into v_perfil from public.perfiles where id = v_cliente;
  if not found or v_perfil.nombre = '' or v_perfil.celular is null then
    raise exception 'Completa tu nombre y celular en «Mis datos» antes de pedir.' using errcode = '23514';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'El pedido debe tener entre 1 y 30 productos.' using errcode = '23514';
  end if;

  if char_length(coalesce(p_indicaciones, '')) > 300 then
    raise exception 'Las indicaciones pueden tener máximo 300 caracteres.' using errcode = '23514';
  end if;

  -- Un pedido sin pagar a la vez por cliente (evita llenar la base de pedidos abandonados).
  if exists (select 1 from public.pedidos
             where cliente_id = v_cliente and estado = 'esperando_pago'
               and creado_en > now() - interval '30 minutes') then
    raise exception 'Ya tienes un pedido esperando pago. Págalo o espera unos minutos.' using errcode = '23514';
  end if;

  -- Primera pasada: validar todo y calcular el total.
  for v_item in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item -> 'medias') is distinct from 'number'
       or (v_item ->> 'medias') !~ '^[0-9]+$' then
      raise exception 'Cantidad inválida.' using errcode = '23514';
    end if;
    v_medias := (v_item ->> 'medias')::integer;
    if v_medias not between 1 and 40 then
      raise exception 'Cada producto va desde media libra hasta 20 libras.' using errcode = '23514';
    end if;

    begin
      select * into v_producto from public.productos
      where id = (v_item ->> 'producto_id')::uuid and visible and disponible;
    exception when invalid_text_representation then
      raise exception 'Producto inválido.' using errcode = '23514';
    end;
    if not found then
      raise exception 'Un producto de tu pedido ya no está disponible.' using errcode = '23514';
    end if;
    if v_producto.id = any (v_vistos) then
      raise exception 'Un producto está repetido en el pedido.' using errcode = '23514';
    end if;
    v_vistos := v_vistos || v_producto.id;

    v_total := v_total + round(v_producto.precio_libra * v_medias / 2.0)::integer;
  end loop;

  insert into public.pedidos (cliente_id, total, indicaciones)
  values (v_cliente, v_total, btrim(coalesce(p_indicaciones, '')))
  returning id into v_pedido;

  -- Segunda pasada: guardar cada producto con su precio del momento.
  insert into public.pedido_items (pedido_id, producto_id, nombre_producto, precio_libra, medias, subtotal)
  select v_pedido, pr.id, pr.nombre, pr.precio_libra, (e ->> 'medias')::integer,
         round(pr.precio_libra * (e ->> 'medias')::integer / 2.0)::integer
  from jsonb_array_elements(p_items) e
  join public.productos pr on pr.id = (e ->> 'producto_id')::uuid;

  return query select v_pedido, v_total;
end $$;
revoke all on function public.crear_pedido(jsonb, text) from public, anon, authenticated;
grant execute on function public.crear_pedido(jsonb, text) to authenticated;

-- ---------------------------------------------------------------------
-- 5) Cambiar el estado de un pedido (solo el administrador)
-- ---------------------------------------------------------------------
-- Pasos permitidos: pagado → listo → entregado; y cancelar si aún no se entregó.
-- «pagado» NO se puede poner aquí: lo pone solo la función de pago con la confirmación de Nequi.
create function public.cambiar_estado_pedido(p_pedido bigint, p_estado text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actual text;
begin
  if not public.es_admin() then
    raise exception 'Solo el administrador puede cambiar el estado de un pedido.' using errcode = '42501';
  end if;

  select estado into v_actual from public.pedidos where id = p_pedido for update;
  if not found then
    raise exception 'El pedido no existe.' using errcode = '23514';
  end if;

  if not (
       (v_actual = 'pagado' and p_estado = 'listo')
    or (v_actual = 'listo' and p_estado = 'entregado')
    or (v_actual in ('esperando_pago', 'pagado', 'listo') and p_estado = 'cancelado')
  ) then
    raise exception 'No se puede pasar de % a %.', v_actual, p_estado using errcode = '23514';
  end if;

  update public.pedidos set
    estado       = p_estado,
    listo_en     = case when p_estado = 'listo' then now() else listo_en end,
    entregado_en = case when p_estado = 'entregado' then now() else entregado_en end,
    cancelado_en = case when p_estado = 'cancelado' then now() else cancelado_en end
  where id = p_pedido;
end $$;
revoke all on function public.cambiar_estado_pedido(bigint, text) from public, anon, authenticated;
grant execute on function public.cambiar_estado_pedido(bigint, text) to authenticated;

-- ---------------------------------------------------------------------
-- 6) Limpieza general (se puede repetir sin daño)
-- ---------------------------------------------------------------------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke truncate, trigger, references on public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;
