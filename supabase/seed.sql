-- Datos de DEMOSTRACIÓN para UNIKARD (hackathon). Claramente ficticios.

insert into public.institutions (name, slug, description) values
  ('Universidad Demo', 'universidad-demo', 'Institución ficticia para la demo del hackathon Dev3pack.'),
  ('Dev3pack', 'dev3pack', 'Organizador del hackathon Dev3pack.'),
  ('Campus Tech', 'campus-tech', 'Institución ficticia aliada con beneficios para estudiantes.'),
  ('Startup Lab', 'startup-lab', 'Laboratorio de emprendimiento ficticio.')
on conflict (slug) do nothing;

insert into public.benefits (institution_id, merchant, title, description, discount_type, discount_value, conditions, category)
select i.id, v.merchant, v.title, v.description, v.discount_type, v.discount_value, v.conditions, v.category
from public.institutions i
cross join (values
  ('Cafetería Central', 'Café 20% para estudiantes', 'Descuento en bebidas y snacks con carnet UNIKARD vigente.', 'percent', 20, 'Mostrar QR verificado. Válido de lunes a viernes.', 'alimentación'),
  ('Librería Campus', 'Libros 15% de descuento', '15% en libros y material académico.', 'percent', 15, 'No acumulable con otras promociones.', 'educación'),
  ('Gym Campus', 'Membresía 30% primer mes', '30% de descuento en el primer mes de membresía.', 'percent', 30, 'Solo estudiantes con credencial universitaria válida.', 'salud'),
  ('Coworking Hub', 'Día gratis de coworking', 'Un día de coworking gratis por semana.', 'fixed', 100, 'Reservar en mostrador con QR.', 'productividad'),
  ('Tienda Tech', 'Accesorios 10% de descuento', '10% en accesorios de tecnología.', 'percent', 10, 'Excluye lanzamientos.', 'tecnología'),
  ('Cine Universitario', 'Entrada 2x1 los miércoles', 'Dos entradas por el precio de una los miércoles.', 'fixed', 50, 'Presentar credencial estudiantil.', 'entretenimiento')
) as v(merchant, title, description, discount_type, discount_value, conditions, category)
where i.slug = 'universidad-demo'
on conflict do nothing;
