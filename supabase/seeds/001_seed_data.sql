-- Public curriculum seed data. Safe to run repeatedly.
insert into public.levels (code, name, description, order_index) values
  ('A1', 'Débutant', 'Compréhension et expression de base', 1),
  ('A2', 'Élémentaire', 'Communication simple dans les situations habituelles', 2),
  ('B1', 'Intermédiaire', 'Autonomie dans les situations familières', 3),
  ('B2', 'Avancé', 'Communication spontanée et aisée', 4),
  ('C1', 'Autonome', 'Maîtrise avancée du français', 5)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description;

insert into public.exercise_categories (name, description, color, type, order_index) values
  ('Grammaire', 'Exercices de grammaire française', '#635BFF', 'grammar', 1),
  ('Conjugaison', 'Exercices de conjugaison', '#8B5CF6', 'conjugation', 2),
  ('Lexique', 'Exercices de vocabulaire en contexte', '#22C55E', 'vocabulary', 3)
on conflict (name) do update set
  description = excluded.description,
  color = excluded.color,
  type = excluded.type,
  order_index = excluded.order_index;

insert into public.modules (level_id, title, slug, description, order_index, estimated_minutes)
select level.id, module.title, module.slug, module.description, module.order_index, module.estimated_minutes
from public.levels as level
cross join (values
  ('Conjugaison essentielle', 'present-indicatif', 'Conjuguer les verbes indispensables dans les temps les plus utilisés', 1, 45),
  ('Grammaire fondamentale', 'grammaire-fondamentale', 'Construire des phrases correctes avec les règles essentielles', 2, 45),
  ('Lexique du quotidien', 'lexique-quotidien', 'Communiquer avec le vocabulaire des situations courantes', 3, 45)
) as module(title, slug, description, order_index, estimated_minutes)
where level.code = 'A1'
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  estimated_minutes = excluded.estimated_minutes;

insert into public.lessons (module_id, title, slug, description, content_json, difficulty, estimated_minutes, order_index, published)
select module.id, lesson.title, lesson.slug, lesson.description, lesson.content_json, lesson.difficulty, lesson.estimated_minutes, lesson.order_index, true
from public.modules as module
join (values
  (
    'present-indicatif', 'Les verbes réguliers en -er', 'present-indicatif',
    'Apprenez les terminaisons du présent pour les verbes réguliers.',
    $json${"introduction":"Le présent décrit une action actuelle, une habitude ou une vérité générale.","rules":[{"title":"Terminaisons des verbes en -er","content":"On garde le radical et on ajoute -e, -es, -e, -ons, -ez, -ent."}],"examples":[{"incorrect":"Nous parle français.","correct":"Nous parlons français.","explanation":"Avec nous, la terminaison est -ons."}],"notes":["La terminaison -ent de ils et elles ne se prononce généralement pas."],"summary":["Repérez le radical, puis choisissez la terminaison correspondant au sujet."]}$json$::jsonb,
    1, 10, 1
  ),
  (
    'present-indicatif', 'Être et avoir au présent', 'etre-avoir-present',
    'Utilisez correctement les deux verbes les plus fréquents en français.',
    $json${"introduction":"Être et avoir servent seuls, mais aussi comme auxiliaires pour former d’autres temps.","rules":[{"title":"Être","content":"Je suis, tu es, il est, nous sommes, vous êtes, ils sont."},{"title":"Avoir","content":"J’ai, tu as, il a, nous avons, vous avez, ils ont."}],"examples":[{"incorrect":"Nous sommes un cours.","correct":"Nous avons un cours.","explanation":"On utilise avoir pour exprimer la possession."}],"notes":["J’ai s’écrit avec une apostrophe."],"summary":["Mémorisez ces deux conjugaisons : elles apparaissent partout."]}$json$::jsonb,
    1, 10, 2
  ),
  (
    'present-indicatif', 'Le passé composé', 'passe-compose',
    'Racontez une action terminée avec avoir ou être et un participe passé.',
    $json${"introduction":"Le passé composé exprime une action achevée dans le passé.","rules":[{"title":"Construction","content":"Auxiliaire avoir ou être au présent + participe passé."},{"title":"Avec être","content":"Le participe passé s’accorde généralement avec le sujet."}],"examples":[{"incorrect":"Elle a arrivée tôt.","correct":"Elle est arrivée tôt.","explanation":"Le verbe arriver se conjugue avec être."}],"notes":["Les verbes de mouvement courants utilisent souvent être."],"summary":["Choisissez l’auxiliaire, formez le participe passé, puis vérifiez l’accord."]}$json$::jsonb,
    2, 12, 3
  ),
  (
    'grammaire-fondamentale', 'Les articles', 'articles-francais',
    'Choisissez entre un, une, des, le, la, les et l’.',
    $json${"introduction":"L’article accompagne le nom et indique son genre, son nombre et son caractère défini ou indéfini.","rules":[{"title":"Articles indéfinis","content":"Un et une présentent une chose non identifiée ; des présente plusieurs choses."},{"title":"Articles définis","content":"Le, la, l’ et les désignent une chose connue ou une catégorie générale."}],"examples":[{"incorrect":"Je lis une journal.","correct":"Je lis un journal.","explanation":"Journal est masculin."}],"notes":["Devant une voyelle ou un h muet, le et la deviennent l’."],"summary":["Observez le genre, le nombre et le contexte du nom."]}$json$::jsonb,
    1, 10, 1
  ),
  (
    'grammaire-fondamentale', 'Le genre et le pluriel', 'genre-pluriel-noms',
    'Reconnaissez le masculin, le féminin et les principaux pluriels.',
    $json${"introduction":"Chaque nom français a un genre et peut changer de forme au pluriel.","rules":[{"title":"Pluriel régulier","content":"On ajoute généralement un -s au nom."},{"title":"Pluriels particuliers","content":"Certains noms en -al deviennent -aux et certains noms en -eau prennent -x."}],"examples":[{"incorrect":"Des chevals.","correct":"Des chevaux.","explanation":"Cheval fait partie des noms en -al qui deviennent -aux."}],"notes":["Le -s ou le -x final du pluriel ne se prononce souvent pas."],"summary":["Apprenez le nom avec son article pour mémoriser son genre."]}$json$::jsonb,
    1, 10, 2
  ),
  (
    'grammaire-fondamentale', 'L’accord des adjectifs', 'accord-adjectifs',
    'Accordez l’adjectif avec le nom en genre et en nombre.',
    $json${"introduction":"L’adjectif précise le nom et s’accorde avec lui.","rules":[{"title":"Féminin","content":"On ajoute souvent un -e : petit devient petite."},{"title":"Pluriel","content":"On ajoute généralement un -s : petit devient petits ou petites."}],"examples":[{"incorrect":"Une voiture noir.","correct":"Une voiture noire.","explanation":"Voiture est féminin singulier."}],"notes":["Certains adjectifs ont une forme irrégulière : beau devient belle."],"summary":["Identifiez d’abord le nom, puis accordez l’adjectif."]}$json$::jsonb,
    2, 12, 3
  ),
  (
    'lexique-quotidien', 'Se présenter', 'se-presenter',
    'Donnez votre nom, votre âge, votre origine et votre profession.',
    $json${"introduction":"Quelques phrases simples suffisent pour engager une première conversation.","rules":[{"title":"Informations essentielles","content":"Je m’appelle…, j’ai … ans, je viens de…, je suis…"}],"examples":[{"incorrect":"Je suis vingt ans.","correct":"J’ai vingt ans.","explanation":"En français, l’âge s’exprime avec avoir."}],"notes":["Utilisez vous dans une situation formelle."],"summary":["Nom, âge, origine et activité forment une présentation claire."]}$json$::jsonb,
    1, 10, 1
  ),
  (
    'lexique-quotidien', 'La vie quotidienne', 'vie-quotidienne',
    'Parlez de votre routine, de vos horaires et de vos déplacements.',
    $json${"introduction":"Le vocabulaire de la routine permet de décrire une journée ordinaire.","rules":[{"title":"Organiser sa journée","content":"Le matin, puis, ensuite, l’après-midi, le soir et enfin structurent le récit."}],"examples":[{"incorrect":"Je prends le petit déjeuner à nuit.","correct":"Je prends le petit déjeuner le matin.","explanation":"Le petit déjeuner se prend généralement le matin."}],"notes":["Les verbes pronominaux sont fréquents : se lever, se préparer, se coucher."],"summary":["Associez chaque action à un moment de la journée."]}$json$::jsonb,
    1, 10, 2
  ),
  (
    'lexique-quotidien', 'Au restaurant', 'au-restaurant',
    'Commandez un repas, posez une question et demandez l’addition.',
    $json${"introduction":"Au restaurant, des formules polies rendent la communication simple et naturelle.","rules":[{"title":"Commander poliment","content":"Je voudrais…, je vais prendre…, s’il vous plaît."},{"title":"Terminer le repas","content":"Pour payer, demandez : L’addition, s’il vous plaît."}],"examples":[{"incorrect":"Je veux eau.","correct":"Je voudrais de l’eau, s’il vous plaît.","explanation":"Je voudrais est plus poli et eau demande un article."}],"notes":["Le plat du jour est la proposition spéciale du restaurant."],"summary":["Saluez, commandez avec je voudrais, puis demandez l’addition."]}$json$::jsonb,
    1, 10, 3
  )
) as lesson(module_slug, title, slug, description, content_json, difficulty, estimated_minutes, order_index)
  on lesson.module_slug = module.slug
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  content_json = excluded.content_json,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  published = true;

insert into public.exercises (lesson_id, type, prompt, instruction, options, correct_answer, explanation, rule, difficulty, xp, tags)
select lesson.id, exercise.type, exercise.prompt, exercise.instruction, exercise.options, exercise.correct_answer, exercise.explanation, exercise.rule, exercise.difficulty, exercise.xp, exercise.tags
from public.lessons as lesson
join (values
  ('present-indicatif', 'multiple_choice', 'Nous ___ français chaque jour.', 'Choisissez la bonne forme du verbe parler.', '["parle","parlons","parlez"]'::jsonb, '"parlons"'::jsonb, 'Avec nous, un verbe régulier en -er se termine par -ons.', 'Parler : nous parlons.', 1, 10, array['conjugation','present']),
  ('present-indicatif', 'multiple_choice', 'Tu ___ à Casablanca.', 'Conjuguez le verbe habiter.', '["habite","habites","habitons"]'::jsonb, '"habites"'::jsonb, 'Avec tu, la terminaison est -es.', 'Habiter : tu habites.', 1, 10, array['conjugation','present']),
  ('present-indicatif', 'multiple_choice', 'Ils ___ la télévision le soir.', 'Conjuguez le verbe regarder.', '["regarde","regardons","regardent"]'::jsonb, '"regardent"'::jsonb, 'Avec ils, la terminaison écrite est -ent.', 'Regarder : ils regardent.', 1, 10, array['conjugation','present']),

  ('etre-avoir-present', 'multiple_choice', 'Je ___ étudiant.', 'Choisissez la forme correcte de être.', '["suis","es","sommes"]'::jsonb, '"suis"'::jsonb, 'La première personne de être est je suis.', 'Être : je suis.', 1, 10, array['conjugation','etre']),
  ('etre-avoir-present', 'multiple_choice', 'Nous ___ un cours de français.', 'Choisissez la forme correcte de avoir.', '["avons","sommes","avez"]'::jsonb, '"avons"'::jsonb, 'Pour exprimer la possession avec nous, on dit nous avons.', 'Avoir : nous avons.', 1, 10, array['conjugation','avoir']),
  ('etre-avoir-present', 'multiple_choice', 'Elles ___ prêtes.', 'Choisissez la forme correcte de être.', '["ont","sont","êtes"]'::jsonb, '"sont"'::jsonb, 'Avec elles, être devient sont.', 'Être : elles sont.', 1, 10, array['conjugation','etre']),

  ('passe-compose', 'multiple_choice', 'Hier, j’___ le musée.', 'Complétez au passé composé avec visiter.', '["ai visité","suis visité","visite"]'::jsonb, '"ai visité"'::jsonb, 'Visiter se conjugue avec avoir : j’ai visité.', 'Passé composé : avoir + participe passé.', 2, 15, array['conjugation','past']),
  ('passe-compose', 'multiple_choice', 'Nous ___ nos devoirs.', 'Complétez au passé composé avec terminer.', '["avons terminé","sommes terminés","terminons"]'::jsonb, '"avons terminé"'::jsonb, 'Terminer utilise l’auxiliaire avoir.', 'Nous avons + participe passé.', 2, 15, array['conjugation','past']),
  ('passe-compose', 'multiple_choice', 'Elle ___ à huit heures.', 'Complétez au passé composé avec arriver.', '["a arrivé","est arrivée","arrive"]'::jsonb, '"est arrivée"'::jsonb, 'Arriver utilise être et le participe s’accorde avec elle.', 'Elle est arrivée.', 2, 15, array['conjugation','past']),

  ('articles-francais', 'multiple_choice', 'J’achète ___ livre.', 'Choisissez l’article indéfini correct.', '["un","une","des"]'::jsonb, '"un"'::jsonb, 'Livre est masculin singulier.', 'Masculin singulier indéfini : un.', 1, 10, array['grammar','articles']),
  ('articles-francais', 'multiple_choice', '___ école est fermée.', 'Choisissez l’article défini correct.', '["Le","La","L’"]'::jsonb, '"L’"'::jsonb, 'Devant une voyelle, le ou la devient l’.', 'Élision devant une voyelle : l’.', 1, 10, array['grammar','articles']),
  ('articles-francais', 'multiple_choice', 'Nous aimons ___ musique.', 'Choisissez l’article défini correct.', '["le","la","les"]'::jsonb, '"la"'::jsonb, 'Musique est féminin singulier.', 'Féminin singulier défini : la.', 1, 10, array['grammar','articles']),

  ('genre-pluriel-noms', 'multiple_choice', 'Un cheval, des ___.', 'Choisissez le pluriel correct.', '["chevals","chevaux","chevaus"]'::jsonb, '"chevaux"'::jsonb, 'Cheval devient chevaux au pluriel.', 'De nombreux noms en -al deviennent -aux.', 1, 10, array['grammar','plural']),
  ('genre-pluriel-noms', 'multiple_choice', 'Une amie, deux ___.', 'Choisissez le pluriel correct.', '["amies","amis","amie"]'::jsonb, '"amies"'::jsonb, 'On ajoute -s à amie au pluriel.', 'Pluriel régulier : nom + s.', 1, 10, array['grammar','plural']),
  ('genre-pluriel-noms', 'multiple_choice', 'Le journal, les ___.', 'Choisissez le pluriel correct.', '["journals","journaux","journales"]'::jsonb, '"journaux"'::jsonb, 'Journal devient journaux au pluriel.', 'Certains noms en -al deviennent -aux.', 1, 10, array['grammar','plural']),

  ('accord-adjectifs', 'multiple_choice', 'Une robe ___.', 'Accordez l’adjectif rouge.', '["rouge","rouges","rougé"]'::jsonb, '"rouge"'::jsonb, 'Rouge a la même forme au masculin et au féminin singulier.', 'L’adjectif s’accorde avec le nom.', 2, 15, array['grammar','adjectives']),
  ('accord-adjectifs', 'multiple_choice', 'Des garçons ___.', 'Accordez l’adjectif sportif.', '["sportif","sportifs","sportives"]'::jsonb, '"sportifs"'::jsonb, 'Garçons est masculin pluriel : sportifs.', 'Masculin pluriel : ajout de -s.', 2, 15, array['grammar','adjectives']),
  ('accord-adjectifs', 'multiple_choice', 'Une histoire ___.', 'Accordez l’adjectif intéressant.', '["intéressant","intéressante","intéressants"]'::jsonb, '"intéressante"'::jsonb, 'Histoire est féminin singulier.', 'Féminin singulier : intéressante.', 2, 15, array['grammar','adjectives']),

  ('se-presenter', 'multiple_choice', 'Bonjour, je m’___ Léa.', 'Complétez la présentation.', '["appelle","appelons","appelez"]'::jsonb, '"appelle"'::jsonb, 'On dit je m’appelle pour donner son nom.', 'Se présenter : je m’appelle.', 1, 10, array['vocabulary','introduction']),
  ('se-presenter', 'multiple_choice', 'J’___ vingt ans.', 'Complétez avec être ou avoir.', '["ai","suis","est"]'::jsonb, '"ai"'::jsonb, 'L’âge s’exprime avec le verbe avoir.', 'Âge : avoir + nombre + ans.', 1, 10, array['vocabulary','introduction']),
  ('se-presenter', 'multiple_choice', 'Je viens ___ Maroc.', 'Choisissez la préposition correcte.', '["du","de la","des"]'::jsonb, '"du"'::jsonb, 'Maroc est un pays masculin : du Maroc.', 'Venir de + pays masculin : du.', 1, 10, array['vocabulary','introduction']),

  ('vie-quotidienne', 'multiple_choice', 'Je me ___ à sept heures.', 'Complétez avec le verbe se réveiller.', '["réveille","réveilles","réveillons"]'::jsonb, '"réveille"'::jsonb, 'Avec je, on dit je me réveille.', 'Verbe pronominal : je me réveille.', 1, 10, array['vocabulary','routine']),
  ('vie-quotidienne', 'multiple_choice', 'Après le travail, je rentre à la ___.', 'Choisissez le lieu logique.', '["maison","matin","semaine"]'::jsonb, '"maison"'::jsonb, 'Rentrer à la maison signifie revenir chez soi.', 'Expression : rentrer à la maison.', 1, 10, array['vocabulary','routine']),
  ('vie-quotidienne', 'multiple_choice', 'Je prends le ___ pour aller au bureau.', 'Choisissez un moyen de transport.', '["bus","dîner","réveil"]'::jsonb, '"bus"'::jsonb, 'Le bus est un moyen de transport.', 'Expression : prendre le bus.', 1, 10, array['vocabulary','routine']),

  ('au-restaurant', 'multiple_choice', 'Je voudrais ___ eau.', 'Choisissez l’expression correcte.', '["de l’","du","des"]'::jsonb, '"de l’"'::jsonb, 'Devant eau, on utilise de l’.', 'Quantité non précisée devant une voyelle : de l’.', 1, 10, array['vocabulary','restaurant']),
  ('au-restaurant', 'multiple_choice', 'L’addition, s’il vous ___.', 'Complétez la formule de politesse.', '["plaît","merci","bonjour"]'::jsonb, '"plaît"'::jsonb, 'La formule complète est s’il vous plaît.', 'Politesse : s’il vous plaît.', 1, 10, array['vocabulary','restaurant']),
  ('au-restaurant', 'multiple_choice', 'Comme plat, je prends le ___ du jour.', 'Choisissez le mot correct.', '["menu","verre","serveur"]'::jsonb, '"menu"'::jsonb, 'Le menu du jour présente les plats proposés.', 'Expression : le menu du jour.', 1, 10, array['vocabulary','restaurant'])
) as exercise(lesson_slug, type, prompt, instruction, options, correct_answer, explanation, rule, difficulty, xp, tags)
  on exercise.lesson_slug = lesson.slug
where not exists (
  select 1 from public.exercises existing
  where existing.lesson_id = lesson.id and existing.prompt = exercise.prompt
);
