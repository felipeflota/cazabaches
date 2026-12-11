-- Seed de demo: 20 reportes alrededor de Barranca del Muerto 261, CDMX
-- (19.3605, -99.1870). Son datos de ejemplo para ver el radar con vida.

-- Vecinos de demo. Son cuentas reales (no anónimas) porque reports.user_id
-- apunta a auth.users y la política de insert exige cuenta no anónima.
insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_sso_user, is_anonymous
)
select
  u.id,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  u.email,
  extensions.crypt('demo-fixthis', extensions.gen_salt('bf')),
  now(), now(), now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('nombre', u.nombre),
  false, false
from (values
  ('11111111-1111-4111-8111-111111111111'::uuid, 'vecina.ana@demo.fixthis', 'Ana'),
  ('22222222-2222-4222-8222-222222222222'::uuid, 'vecino.beto@demo.fixthis', 'Beto'),
  ('33333333-3333-4333-8333-333333333333'::uuid, 'vecina.cris@demo.fixthis', 'Cris'),
  ('44444444-4444-4444-8444-444444444444'::uuid, 'vecino.dani@demo.fixthis', 'Dani')
) as u(id, email, nombre)
on conflict (id) do nothing;

insert into public.reports
  (user_id, lat, lng, category, severity, title, description, status, votes_count, created_at)
values
  ('11111111-1111-4111-8111-111111111111', 19.36120, -99.18640, 'bache',     5, 'Bache que ya se tragó una llanta',      'A media calle, sin señalizar. De noche no se ve.',        'abierto',    47, now() - interval '14 days 6 hours'),
  ('22222222-2222-4222-8222-222222222222', 19.35980, -99.18810, 'fuga',      4, 'Fuga de agua desde hace semanas',       'Sale agua limpia todo el día. Nadie viene.',              'abierto',    33, now() - interval '12 days 3 hours'),
  ('33333333-3333-4333-8333-333333333333', 19.36210, -99.18920, 'luminaria', 3, 'Poste sin luz, está oscurísimo',        'Toda la cuadra apagada. Da miedo pasar.',                 'abierto',    21, now() - interval '11 days 9 hours'),
  ('44444444-4444-4444-8444-444444444444', 19.35890, -99.18550, 'basura',    2, 'Tiradero en la esquina',               'Llevan tres semanas sin recoger.',                        'abierto',    12, now() - interval '10 days 1 hour'),
  ('11111111-1111-4111-8111-111111111111', 19.36340, -99.18720, 'banqueta',  4, 'Banqueta levantada, ya se cayó alguien','La raíz del árbol rompió todo el piso.',                  'abierto',    28, now() - interval '9 days 14 hours'),
  ('22222222-2222-4222-8222-222222222222', 19.35760, -99.18980, 'semaforo',  5, 'Semáforo descompuesto en el cruce',     'Parpadea en ámbar desde el lunes. Ya hubo dos choques.',   'en_proceso', 56, now() - interval '9 days 2 hours'),
  ('33333333-3333-4333-8333-333333333333', 19.36050, -99.18390, 'bache',     3, 'Bache en la entrada del estacionamiento','Chico pero crece cada que llueve.',                      'abierto',     8, now() - interval '8 days 7 hours'),
  ('44444444-4444-4444-8444-444444444444', 19.36480, -99.18840, 'luminaria', 2, 'Foco parpadeando toda la noche',       'Prende y apaga, no deja dormir.',                         'abierto',     5, now() - interval '8 days'),
  ('11111111-1111-4111-8111-111111111111', 19.35680, -99.18680, 'fuga',      5, 'Fuga enorme, la calle es un río',      'Sale del camellón. Ya se hizo un socavón.',               'abierto',    71, now() - interval '7 days 5 hours'),
  ('22222222-2222-4222-8222-222222222222', 19.36270, -99.19050, 'basura',    3, 'Montón de escombro en la banqueta',    'Alguien dejó cascajo de una obra.',                       'abierto',    14, now() - interval '6 days 11 hours'),
  ('33333333-3333-4333-8333-333333333333', 19.35910, -99.19120, 'bache',     4, 'Serie de baches en toda la cuadra',    'Son como seis seguidos. Imposible esquivarlos.',          'abierto',    39, now() - interval '6 days 2 hours'),
  ('44444444-4444-4444-8444-444444444444', 19.36400, -99.18460, 'banqueta',  3, 'No hay rampa en la esquina',           'Imposible cruzar con silla de ruedas o carriola.',        'abierto',    24, now() - interval '5 days 8 hours'),
  ('11111111-1111-4111-8111-111111111111', 19.35820, -99.18320, 'luminaria', 4, 'Poste tirado desde la tormenta',       'Está recargado en un árbol con cables colgando.',         'en_proceso', 44, now() - interval '4 days 16 hours'),
  ('22222222-2222-4222-8222-222222222222', 19.36180, -99.18250, 'basura',    1, 'Bote de basura desbordado',            'Nada grave pero huele feo.',                              'resuelto',    3, now() - interval '4 days 3 hours'),
  ('33333333-3333-4333-8333-333333333333', 19.36550, -99.19010, 'semaforo',  3, 'Semáforo peatonal no da tiempo',       'Cambia en cinco segundos, no alcanzas a cruzar.',         'abierto',    17, now() - interval '3 days 9 hours'),
  ('44444444-4444-4444-8444-444444444444', 19.35730, -99.18450, 'bache',     2, 'Bache chiquito junto al tope',         'Todavía se puede esquivar, pero ahí va.',                 'abierto',     4, now() - interval '2 days 12 hours'),
  ('11111111-1111-4111-8111-111111111111', 19.36090, -99.19180, 'fuga',      3, 'Coladera sin tapa',                    'Está abierta en plena banqueta. Peligrosísimo.',          'abierto',    31, now() - interval '2 days 1 hour'),
  ('22222222-2222-4222-8222-222222222222', 19.36310, -99.18580, 'banqueta',  2, 'Poste de luz a media banqueta',        'Tienes que bajarte a la calle para pasar.',               'abierto',     9, now() - interval '1 day 7 hours'),
  ('33333333-3333-4333-8333-333333333333', 19.35950, -99.18740, 'basura',    4, 'Tiradero creciendo en el baldío',      'Ya hay ratas. Lleva meses.',                              'abierto',    26, now() - interval '18 hours'),
  ('44444444-4444-4444-8444-444444444444', 19.36220, -99.18680, 'bache',     5, 'Socavón abriéndose en el carril',      'Se ve profundo. Van a caer coches.',                      'abierto',    18, now() - interval '3 hours');
