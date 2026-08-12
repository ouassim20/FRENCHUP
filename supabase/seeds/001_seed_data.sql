-- Public curriculum seed data. User-specific rows are created by setup_new_user().
insert into public.levels (code, name, description, order_index) values
  ('A1', 'Débutant', 'Compréhension et expression de base', 1),
  ('A2', 'Élémentaire', 'Communication simple dans les situations habituelles', 2),
  ('B1', 'Intermédiaire', 'Autonomie dans les situations familières', 3),
  ('B2', 'Avancé', 'Communication spontanée et aisée', 4),
  ('C1', 'Autonome', 'Maîtrise avancée du français', 5)
on conflict (code) do nothing;

insert into public.exercise_categories (name, description, color, type, order_index) values
  ('Grammaire', 'Exercices de grammaire française', '#635BFF', 'grammar', 1),
  ('Conjugaison', 'Exercices de conjugaison', '#8B5CF6', 'conjugation', 2),
  ('Vocabulaire', 'Exercices de vocabulaire', '#22C55E', 'vocabulary', 3)
on conflict (name) do nothing;

insert into public.modules (level_id, title, slug, description, order_index, estimated_minutes)
select id, 'Le présent de l’indicatif', 'present-indicatif', 'Conjuguer et employer les verbes courants au présent', 1, 40
from public.levels where code = 'A1'
on conflict (slug) do nothing;

insert into public.lessons (module_id, title, slug, description, content_json, difficulty, estimated_minutes, order_index, published)
select id, 'Les verbes réguliers en -er', 'present-indicatif', 'Apprenez les terminaisons du présent pour les verbes réguliers.',
  '{"introduction":"Le présent décrit une action actuelle ou habituelle.","rules":[{"title":"Terminaisons","content":"Les terminaisons sont -e, -es, -e, -ons, -ez, -ent."}],"examples":[{"correct":"Nous parlons français.","explanation":"Avec nous, parler prend la terminaison -ons."}],"notes":["La terminaison -ent ne se prononce généralement pas."],"summary":["Repérez le radical, puis ajoutez la terminaison correspondant au sujet."]}'::jsonb,
  1, 10, 1, true
from public.modules where slug = 'present-indicatif'
on conflict (slug) do nothing;

insert into public.exercises (lesson_id, type, prompt, instruction, options, correct_answer, explanation, rule, difficulty, xp, tags)
select id, 'multiple_choice', 'Nous ___ français chaque jour.', 'Choisissez la bonne forme du verbe parler.',
  '["parle", "parlons", "parlez"]'::jsonb, '"parlons"'::jsonb,
  'Avec nous, un verbe régulier en -er se termine par -ons.',
  'Parler : je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent.', 1, 10, array['conjugation','present']
from public.lessons where slug = 'present-indicatif';
