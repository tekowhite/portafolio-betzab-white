-- Datos iniciales del portafolio de Bechi (todas las imágenes en formato .webp)

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('brand_name', 'Bechi Fotografía'),
  ('tagline', 'Fotografía de naturaleza, escena y momentos con luz propia'),
  ('bio', 'Capturo instantes reales entre la fauna silvestre, el detalle macro y la expresión viva sobre el escenario. Trabajo proyectos fotográficos de forma esporádica según mi disponibilidad semanal.'),
  ('location', 'Calbuco y Valdivia · Región de Los Lagos'),
  ('instagram_handle', 'photografy.bw'),
  ('instagram_url', 'https://www.instagram.com/photografy.bw/'),
  ('contact_email', ''),
  ('whatsapp_number', ''),
  ('availability_status', 'esporadica'),
  ('availability_badge', 'Disponibilidad de acuerdo a contacto previo'),
  ('availability_note', 'No se realizan reservas directas ni agendamientos automáticos. Todo encargo o cobertura requiere contacto previo para confirmar fecha, horario y locación según disponibilidad.');

INSERT OR IGNORE INTO services (slug, title, subtitle, description, deliverables, prior_contact_note, sort_order, visible) VALUES
  (
    'danza-escenario',
    'Cobertura de presentaciones escénicas',
    'Danza, teatro y escenario',
    'Registro expresivo de galas, presentaciones folclóricas, ballet y espectáculos en vivo, respetando la atmósfera y el color de la iluminación escénica.',
    'Galería digital curada en alta resolución · Edición de color y contraste',
    'Disponibilidad de acuerdo a contacto previo para confirmar fecha, lugar y horarios.',
    1,
    1
  ),
  (
    'retratos-exterior',
    'Retratos en exterior con luz natural',
    'Sesiones al aire libre',
    'Sesiones individuales, de pareja o proyectos creativos en locaciones exteriores de Calbuco, Valdivia y alrededores, con dirección cercana y luz natural.',
    'Selección editada en formato digital · Entrega privada en línea',
    'Disponibilidad de acuerdo a contacto previo. Ninguna fecha queda reservada sin confirmación directa.',
    2,
    1
  ),
  (
    'naturaleza-documental',
    'Naturaleza, fauna y macro con luz natural',
    'Entorno austral y detalle',
    'Fotografía documental de flora, fauna silvestre y acercamiento macro para proyectos editoriales, educativos o de conservación.',
    'Licencia de uso editorial o digital según proyecto · Archivos en alta calidad',
    'Disponibilidad de acuerdo a contacto previo para evaluar locación y alcance.',
    3,
    1
  ),
  (
    'otros-proyectos',
    'Otros servicios específicos',
    'Proyectos a medida',
    'Para otros servicios específicos consulte directamente y hablemos sobre su proyecto. Evaluamos ideas personalizadas según fecha, locación y formato de entrega.',
    'Propuesta personalizada según objetivos del proyecto',
    'Disponibilidad de acuerdo a contacto previo por formulario o Instagram.',
    4,
    1
  );

INSERT OR IGNORE INTO photos (slug, title, category, caption, thumb_path, full_path, width, height, featured, sort_order, visible) VALUES
  (
    'martin-pescador',
    'Martín pescador en rama',
    'Aves y Fauna',
    'Observación de Martín pescador grande posado entre líquenes bajo luz natural de ribera.',
    '/assets/photos/thumb/martin-pescador.webp',
    '/assets/photos/full/martin-pescador.webp',
    1800, 1200, 1, 1, 1
  ),
  (
    'bailarina-luz-esmeralda',
    'Luz esmeralda en escena',
    'Danza y Escenario',
    'Instante coreográfico capturado entre haces de luz verde durante presentación teatral.',
    '/assets/photos/thumb/bailarina-luz-esmeralda.webp',
    '/assets/photos/full/bailarina-luz-esmeralda.webp',
    1199, 1800, 1, 2, 1
  ),
  (
    'rayador-en-vuelo',
    'Rayador en vuelo',
    'Aves y Fauna',
    'Barrido limpio de rayador americano planeando sobre fondo boscoso desenfocado.',
    '/assets/photos/thumb/rayador-en-vuelo.webp',
    '/assets/photos/full/rayador-en-vuelo.webp',
    1800, 1200, 1, 3, 1
  ),
  (
    'macro-escarabajo-corteza',
    'Texturas sobre corteza',
    'Macro',
    'Acercamiento macro que revela contrastes blanco y negro sobre corteza con musgo.',
    '/assets/photos/thumb/macro-escarabajo-corteza.webp',
    '/assets/photos/full/macro-escarabajo-corteza.webp',
    1200, 1800, 0, 4, 1
  ),
  (
    'gala-folclorica-escenario',
    'Gala folclórica 2025',
    'Danza y Escenario',
    'Movimiento de faldas y color tradicional sobre tablas en gala artística.',
    '/assets/photos/thumb/gala-folclorica-escenario.webp',
    '/assets/photos/full/gala-folclorica-escenario.webp',
    1800, 1200, 0, 5, 1
  ),
  (
    'cachana-bajo-la-lluvia',
    'Cachaña bajo la lluvia',
    'Aves y Fauna',
    'Cachaña silvestre alimentándose entre ramas húmedas durante jornada lluviosa.',
    '/assets/photos/thumb/cachana-bajo-la-lluvia.webp',
    '/assets/photos/full/cachana-bajo-la-lluvia.webp',
    1200, 1800, 0, 6, 1
  ),
  (
    'duo-ballet-teatro',
    'Dúo de ballet',
    'Danza y Escenario',
    'Composición limpia bajo focos cenitales sobre escenario oscuro.',
    '/assets/photos/thumb/duo-ballet-teatro.webp',
    '/assets/photos/full/duo-ballet-teatro.webp',
    1800, 1200, 0, 7, 1
  ),
  (
    'cachudito-en-rama',
    'Cachudito curioso',
    'Aves y Fauna',
    'Pequeño ave nativa posada en rama fina con bokeh luminoso de follaje.',
    '/assets/photos/thumb/cachudito-en-rama.webp',
    '/assets/photos/full/cachudito-en-rama.webp',
    1800, 1200, 0, 8, 1
  ),
  (
    'macro-arana-hoja',
    'Vida mínima en hoja',
    'Macro',
    'Juego de luz translúcida y profundidad de campo mínima sobre brote verde.',
    '/assets/photos/thumb/macro-arana-hoja.webp',
    '/assets/photos/full/macro-arana-hoja.webp',
    1200, 1800, 0, 9, 1
  ),
  (
    'baile-en-escenario',
    'Dúo en escena cálida',
    'Danza y Escenario',
    'Expresión y cercanía en montaje coreográfico con iluminación cálida.',
    '/assets/photos/thumb/baile-en-escenario.webp',
    '/assets/photos/full/baile-en-escenario.webp',
    1199, 1800, 0, 10, 1
  ),
  (
    'cachana-entre-hojas',
    'Cachaña entre el follaje',
    'Aves y Fauna',
    'Retrato lateral de cachaña entre hojas nativas con tono sereno de bosque austral.',
    '/assets/photos/thumb/cachana-entre-hojas.webp',
    '/assets/photos/full/cachana-entre-hojas.webp',
    1800, 1200, 0, 11, 1
  ),
  (
    'macro-chinche-verde',
    'Chinche metálico',
    'Macro',
    'Detalle iridiscente en macrofotografía sobre hoja con fondo suavizado.',
    '/assets/photos/thumb/macro-chinche-verde.webp',
    '/assets/photos/full/macro-chinche-verde.webp',
    1800, 1200, 0, 12, 1
  );
