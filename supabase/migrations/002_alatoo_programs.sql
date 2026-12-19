-- Ordo: факультет права и новые предметы (программы Ala-Too по официальному сайту)
insert into faculties (id, name) values
  ('ala-law', 'Международного и бизнес-права')
on conflict (id) do update set name = excluded.name;

insert into subjects (id, name, name_ru, area, course) values
  ('js','Programming in JavaScript','Программирование на JavaScript','cs',1),
  ('dart','Mobile Development with Dart','Мобильная разработка на Dart','cs',2),
  ('testing','Software Testing and Debugging','Тестирование и отладка ПО','cs',2)
on conflict (id) do update set name = excluded.name, name_ru = excluded.name_ru;
