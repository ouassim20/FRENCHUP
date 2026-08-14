-- Expand the five CEFR pathways to 80 lessons each: 400 lessons in total.
-- The first 45 lessons are curated in migrations 0003-0005. This migration
-- adds 71 complementary lessons to every level (355 lessons) and three short
-- knowledge checks to every new lesson.

with level_profiles(code, difficulty, minutes, approach, method, tip) as (
  values
    ('A1', 1, 10, 'Découvrir et réutiliser des formes très fréquentes', 'Observez le modèle, dites-le à voix haute, puis créez une phrase personnelle.', 'Gardez des phrases courtes et correctes avant de chercher la complexité.'),
    ('A2', 2, 12, 'Employer la notion dans une situation quotidienne', 'Repérez l’indice dans la phrase, choisissez la forme utile, puis vérifiez le sens.', 'Réutilisez la notion le jour même dans un message ou une courte conversation.'),
    ('B1', 3, 14, 'Gagner en autonomie et relier plusieurs idées', 'Comparez deux formulations, justifiez votre choix, puis reformulez sans modèle.', 'Racontez une expérience réelle pour ancrer chaque nouvelle structure.'),
    ('B2', 4, 16, 'Nuancer le propos et choisir la formulation la plus naturelle', 'Analysez l’intention, choisissez la nuance exacte, puis révisez la fluidité de la phrase.', 'Alternez compréhension, production et correction pour éviter une maîtrise seulement passive.'),
    ('C1', 5, 18, 'Affiner la précision, le registre et le style', 'Évaluez le contexte, mesurez l’effet de chaque formulation, puis réécrivez avec concision.', 'Collectez les tournures authentiques et classez-les par intention, registre et contexte.')
),
topic_blueprints(category, category_order, topic_key, title, focus, example) as (
  values
    ('grammar', 1, 'negation', 'La négation', 'Construire une négation complète et choisir la forme adaptée au contexte.', 'Je ne comprends pas encore cette règle.'),
    ('grammar', 2, 'questions', 'La phrase interrogative', 'Former une question claire à l’oral comme à l’écrit.', 'Pourquoi apprenez-vous le français ?'),
    ('grammar', 3, 'demonstratives', 'Les déterminants démonstratifs', 'Désigner précisément une personne, un objet ou une idée.', 'Cette méthode me convient mieux.'),
    ('grammar', 4, 'possessives', 'Les déterminants possessifs', 'Exprimer la possession en accordant le déterminant avec le nom.', 'Nous partageons nos idées.'),
    ('grammar', 5, 'prepositions-place', 'Les prépositions de lieu', 'Situer et décrire un déplacement avec la bonne préposition.', 'Le carnet est posé sur la table.'),
    ('grammar', 6, 'prepositions-time', 'Les prépositions de temps', 'Situer une action avec depuis, pendant, pour, en et dans.', 'J’étudie le français depuis deux ans.'),
    ('grammar', 7, 'quantity', 'L’expression de la quantité', 'Employer les quantités précises et imprécises avec le nom.', 'Je bois beaucoup d’eau.'),
    ('grammar', 8, 'partitive-articles', 'Les articles partitifs', 'Choisir du, de la, de l’ ou des selon le sens.', 'Nous achetons du pain et de la confiture.'),
    ('grammar', 9, 'object-pronouns', 'Les pronoms compléments', 'Éviter les répétitions en plaçant correctement le pronom.', 'Ce livre, je le recommande souvent.'),
    ('grammar', 10, 'y-en', 'Les pronoms y et en', 'Remplacer un lieu ou un complément introduit par à ou de.', 'Tu vas au marché ? Oui, j’y vais.'),
    ('grammar', 11, 'relative-pronouns', 'Les pronoms relatifs', 'Relier deux propositions sans répéter le nom.', 'Voici la collègue qui dirige le projet.'),
    ('grammar', 12, 'adjective-position', 'La place des adjectifs', 'Placer l’adjectif selon l’usage et le sens recherché.', 'C’est une décision importante.'),
    ('grammar', 13, 'adjective-comparison', 'Comparatif et superlatif', 'Comparer et exprimer le degré avec précision.', 'Cette solution est la plus simple.'),
    ('grammar', 14, 'adverbs', 'La formation des adverbes', 'Former et placer les adverbes pour préciser une action.', 'Elle répond calmement.'),
    ('grammar', 15, 'indirect-speech', 'Le discours rapporté', 'Rapporter des paroles en adaptant les pronoms et les repères.', 'Il explique qu’il arrivera plus tard.'),
    ('grammar', 16, 'cause-result', 'La cause et la conséquence', 'Choisir un connecteur qui rend le raisonnement explicite.', 'Il pleut, donc nous restons à l’intérieur.'),
    ('grammar', 17, 'opposition-concession', 'L’opposition et la concession', 'Opposer deux idées sans perdre la logique du propos.', 'Bien que le défi soit difficile, elle persévère.'),
    ('grammar', 18, 'condition', 'L’expression de la condition', 'Construire une hypothèse cohérente et choisir les temps associés.', 'Si j’avais plus de temps, je lirais davantage.'),
    ('grammar', 19, 'purpose', 'L’expression du but', 'Présenter un objectif avec pour, afin de ou pour que.', 'Je note les mots nouveaux afin de les réviser.'),
    ('grammar', 20, 'passive', 'La voix passive', 'Mettre l’action ou son résultat au premier plan.', 'Le rapport a été relu par toute l’équipe.'),
    ('grammar', 21, 'emphasis', 'La mise en relief', 'Attirer l’attention sur l’information essentielle.', 'Ce qui compte, c’est la régularité.'),
    ('grammar', 22, 'nominalisation', 'La nominalisation', 'Transformer une action en nom pour densifier le discours.', 'La mise en œuvre du projet prendra un mois.'),
    ('grammar', 23, 'connectors', 'Les connecteurs logiques', 'Organiser un texte en hiérarchisant clairement les idées.', 'Tout d’abord, examinons les faits ; ensuite, comparons les solutions.'),
    ('grammar', 24, 'punctuation', 'La ponctuation et le rythme', 'Ponctuer pour clarifier le sens et guider la lecture.', 'Une phrase bien ponctuée se comprend immédiatement.'),

    ('conjugation', 1, 'present-regular', 'Le présent des verbes réguliers', 'Conjuguer les verbes réguliers et reconnaître leurs emplois.', 'Nous travaillons ensemble chaque semaine.'),
    ('conjugation', 2, 'present-irregular', 'Le présent des verbes irréguliers', 'Automatiser les formes fréquentes des verbes irréguliers.', 'Ils viennent souvent nous voir.'),
    ('conjugation', 3, 'reflexive-verbs', 'Les verbes pronominaux', 'Associer le pronom réfléchi au sujet et au temps choisi.', 'Elle se prépare avant de sortir.'),
    ('conjugation', 4, 'imperative', 'L’impératif', 'Donner un conseil, une consigne ou une invitation.', 'Prenez le temps de relire votre réponse.'),
    ('conjugation', 5, 'recent-past', 'Le passé récent', 'Exprimer une action qui vient juste de se terminer.', 'Nous venons de finir la leçon.'),
    ('conjugation', 6, 'near-future', 'Le futur proche', 'Annoncer une intention ou un événement imminent.', 'Je vais appeler le service demain.'),
    ('conjugation', 7, 'passe-compose-avoir', 'Le passé composé avec avoir', 'Former un passé composé et choisir le participe passé.', 'Ils ont terminé le projet hier.'),
    ('conjugation', 8, 'passe-compose-etre', 'Le passé composé avec être', 'Choisir être et accorder le participe avec le sujet.', 'Elles sont arrivées à l’heure.'),
    ('conjugation', 9, 'imperfect', 'L’imparfait', 'Décrire un cadre, une habitude ou une action en cours dans le passé.', 'Quand j’étais enfant, je lisais beaucoup.'),
    ('conjugation', 10, 'past-contrast', 'Imparfait ou passé composé', 'Distinguer le décor passé de l’événement qui le fait avancer.', 'Je marchais quand le téléphone a sonné.'),
    ('conjugation', 11, 'future-simple', 'Le futur simple', 'Exprimer une prévision, une promesse ou un fait futur.', 'Vous recevrez une réponse la semaine prochaine.'),
    ('conjugation', 12, 'future-perfect', 'Le futur antérieur', 'Présenter une action achevée avant une autre action future.', 'Quand tu arriveras, nous aurons déjà mangé.'),
    ('conjugation', 13, 'conditional-present', 'Le conditionnel présent', 'Exprimer une demande polie, un souhait ou une hypothèse.', 'Je voudrais obtenir davantage de renseignements.'),
    ('conjugation', 14, 'conditional-past', 'Le conditionnel passé', 'Exprimer un regret ou une conséquence passée non réalisée.', 'Nous aurions accepté avec plus de temps.'),
    ('conjugation', 15, 'subjunctive-present', 'Le subjonctif présent', 'Exprimer la nécessité, le souhait, le doute ou le sentiment.', 'Il faut que vous soyez prêts.'),
    ('conjugation', 16, 'subjunctive-past', 'Le subjonctif passé', 'Présenter une action antérieure sous un regard subjectif.', 'Je suis ravi que vous ayez réussi.'),
    ('conjugation', 17, 'pluperfect', 'Le plus-que-parfait', 'Situer un événement avant un autre moment du passé.', 'Le train était parti quand nous sommes arrivés.'),
    ('conjugation', 18, 'past-simple', 'Le passé simple', 'Reconnaître le temps narratif des récits écrits.', 'Elle ouvrit la lettre et découvrit la vérité.'),
    ('conjugation', 19, 'past-anterior', 'Le passé antérieur', 'Comprendre l’antériorité immédiate dans un récit soutenu.', 'Dès qu’il eut terminé, il sortit.'),
    ('conjugation', 20, 'present-participle', 'Le participe présent', 'Exprimer deux actions liées avec une forme verbale concise.', 'Connaissant le chemin, elle nous a guidés.'),
    ('conjugation', 21, 'gerund', 'Le gérondif', 'Exprimer la simultanéité, la manière ou la condition.', 'On progresse en pratiquant régulièrement.'),
    ('conjugation', 22, 'tense-agreement', 'La concordance des temps', 'Maintenir des rapports temporels cohérents dans le discours.', 'Il pensait qu’elle viendrait et qu’elle avait compris.'),
    ('conjugation', 23, 'mood-choice', 'Le choix du mode', 'Choisir entre indicatif, subjonctif et conditionnel selon l’intention.', 'Je crois qu’il vient, mais je doute qu’il reste.'),
    ('conjugation', 24, 'literary-tenses', 'Les temps littéraires', 'Comprendre l’effet des temps rares dans les textes soutenus.', 'Le héros poursuivit sa route jusqu’à ce que la nuit fût tombée.'),

    ('lexicon', 1, 'introductions', 'Se présenter et faire connaissance', 'Échanger des informations personnelles avec naturel et politesse.', 'Bonjour, je m’appelle Lina et je travaille à Rabat.'),
    ('lexicon', 2, 'family', 'La famille et les relations', 'Décrire les liens familiaux et les relations entre personnes.', 'Je m’entends très bien avec ma sœur.'),
    ('lexicon', 3, 'daily-routine', 'La routine quotidienne', 'Raconter une journée et enchaîner les activités.', 'D’habitude, je commence ma journée par une promenade.'),
    ('lexicon', 4, 'food', 'Les aliments et les repas', 'Nommer les aliments, exprimer ses goûts et parler des repas.', 'Je préfère les légumes de saison.'),
    ('lexicon', 5, 'shopping', 'Les achats et les services', 'Demander un produit, comparer et régler un achat.', 'Pourriez-vous me proposer une autre taille ?'),
    ('lexicon', 6, 'housing', 'Le logement', 'Décrire un logement et comprendre les conditions de location.', 'Cet appartement lumineux comprend deux chambres.'),
    ('lexicon', 7, 'city', 'La ville et les directions', 'Se repérer, indiquer un chemin et décrire un quartier.', 'Continuez tout droit, puis tournez à gauche.'),
    ('lexicon', 8, 'transport', 'Les transports', 'Organiser un déplacement et comprendre les informations du trajet.', 'Le train à destination de Fès part du quai trois.'),
    ('lexicon', 9, 'travel', 'Le voyage et le tourisme', 'Préparer un séjour, réserver et demander des renseignements.', 'Nous avons réservé une chambre avec vue sur la médina.'),
    ('lexicon', 10, 'weather', 'La météo et les saisons', 'Décrire le temps et ses effets sur les activités.', 'Le ciel se couvre et une averse est annoncée.'),
    ('lexicon', 11, 'health', 'La santé et le bien-être', 'Décrire un symptôme et comprendre une recommandation.', 'J’ai mal à la gorge depuis deux jours.'),
    ('lexicon', 12, 'education', 'Les études et la formation', 'Présenter un parcours, des acquis et un objectif d’apprentissage.', 'Elle suit une formation pour approfondir ses compétences.'),
    ('lexicon', 13, 'work', 'Le travail et la carrière', 'Parler de ses missions, de ses compétences et de ses projets.', 'Ce poste exige de solides compétences en communication.'),
    ('lexicon', 14, 'technology', 'Le numérique et la technologie', 'Décrire des outils, des usages et des enjeux numériques.', 'Cette application protège les données de ses utilisateurs.'),
    ('lexicon', 15, 'media', 'Les médias et l’information', 'Distinguer les faits, les opinions et la fiabilité des sources.', 'Cette affirmation doit être vérifiée auprès de plusieurs sources.'),
    ('lexicon', 16, 'environment', 'L’environnement', 'Parler des ressources, des impacts et des solutions durables.', 'La ville cherche à réduire son empreinte carbone.'),
    ('lexicon', 17, 'society', 'La société et la citoyenneté', 'Décrire un enjeu collectif et participer à un débat civique.', 'Cette mesure vise à renforcer l’égalité des chances.'),
    ('lexicon', 18, 'economy', 'L’économie et la consommation', 'Commenter les prix, le budget et les comportements économiques.', 'L’inflation réduit le pouvoir d’achat des ménages.'),
    ('lexicon', 19, 'culture', 'Les arts et la culture', 'Présenter une œuvre et exprimer un jugement argumenté.', 'Ce roman propose un regard nuancé sur la mémoire.'),
    ('lexicon', 20, 'science', 'Les sciences et la recherche', 'Décrire une démarche, des résultats et leurs limites.', 'Les résultats corroborent partiellement l’hypothèse initiale.'),
    ('lexicon', 21, 'feelings', 'Les émotions et les opinions', 'Exprimer un ressenti et nuancer son point de vue.', 'Je suis partagé : l’idée est séduisante, mais risquée.'),
    ('lexicon', 22, 'idioms', 'Les expressions idiomatiques', 'Comprendre et employer des expressions figées en contexte.', 'Mettre les bouchées doubles signifie intensifier ses efforts.'),
    ('lexicon', 23, 'registers', 'Les registres de langue', 'Adapter le vocabulaire à la situation et à l’interlocuteur.', 'Dans un courriel formel, « Je vous prie de… » convient mieux.')
),
prepared_lessons as (
  select
    level.code,
    level.difficulty,
    level.minutes,
    level.approach,
    level.method,
    level.tip,
    topic.category,
    topic.category_order,
    topic.topic_key,
    topic.title,
    topic.focus,
    topic.example,
    lower(level.code) || '-parcours-' || topic.topic_key as slug,
    case
      when level.code = 'A1' and topic.category = 'grammar' then 'grammaire-fondamentale'
      when level.code = 'A1' and topic.category = 'conjugation' then 'present-indicatif'
      when level.code = 'A1' and topic.category = 'lexicon' then 'lexique-quotidien'
      when topic.category = 'grammar' then lower(level.code) || '-grammaire'
      when topic.category = 'conjugation' then lower(level.code) || '-conjugaison'
      else lower(level.code) || '-lexique'
    end as module_slug
  from level_profiles level
  cross join topic_blueprints topic
)
insert into public.lessons (
  module_id,
  title,
  slug,
  description,
  content_json,
  difficulty,
  estimated_minutes,
  order_index,
  published
)
select
  module.id,
  lesson.title,
  lesson.slug,
  lesson.approach || ' : ' || lower(lesson.focus),
  jsonb_build_object(
    'introduction', lesson.approach || '. Cette leçon est consacrée à « ' || lesson.title || ' ».',
    'rules', jsonb_build_array(
      jsonb_build_object('title', 'Objectif', 'content', lesson.focus),
      jsonb_build_object('title', 'Méthode', 'content', lesson.method)
    ),
    'examples', jsonb_build_array(
      jsonb_build_object('correct', lesson.example, 'explanation', 'Observez la forme, le sens et le contexte de cette phrase modèle.')
    ),
    'notes', jsonb_build_array(lesson.tip),
    'summary', jsonb_build_array(lesson.focus, lesson.method)
  ),
  lesson.difficulty,
  lesson.minutes,
  lesson.category_order + 3,
  true
from prepared_lessons lesson
join public.modules module on module.slug = lesson.module_slug
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  content_json = excluded.content_json,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  published = true;

with level_profiles(code, method) as (
  values
    ('A1', 'Observez le modèle, dites-le à voix haute, puis créez une phrase personnelle.'),
    ('A2', 'Repérez l’indice dans la phrase, choisissez la forme utile, puis vérifiez le sens.'),
    ('B1', 'Comparez deux formulations, justifiez votre choix, puis reformulez sans modèle.'),
    ('B2', 'Analysez l’intention, choisissez la nuance exacte, puis révisez la fluidité de la phrase.'),
    ('C1', 'Évaluez le contexte, mesurez l’effet de chaque formulation, puis réécrivez avec concision.')
),
new_lessons as (
  select
    lesson.id,
    lesson.slug,
    lesson.title,
    lesson.description,
    lesson.content_json->'examples'->0->>'correct' as example,
    lesson.content_json->'rules'->0->>'content' as focus,
    profile.method,
    lesson.difficulty
  from public.lessons lesson
  join level_profiles profile on profile.code = upper(left(lesson.slug, 2))
  where lesson.slug like '%-parcours-%'
),
exercise_blueprints as (
  select
    lesson.*,
    exercise.exercise_order,
    exercise.prompt,
    exercise.instruction,
    exercise.options,
    exercise.answer,
    exercise.explanation,
    exercise.rule
  from new_lessons lesson
  cross join lateral (values
    (
      1,
      'Quel est l’objectif principal de la leçon « ' || lesson.title || ' » ?',
      'Choisissez l’objectif annoncé dans la leçon.',
      jsonb_build_array(lesson.focus, 'Traduire chaque phrase mot à mot.', 'Mémoriser une liste sans contexte.'),
      to_jsonb(lesson.focus),
      'Cet objectif guide les exemples et la pratique de la leçon.',
      lesson.focus
    ),
    (
      2,
      'Quelle phrase sert de modèle dans cette leçon ?',
      'Repérez la phrase française étudiée dans le contenu.',
      jsonb_build_array(lesson.example, 'Cette phrase ne donne aucun contexte.', 'Je n’utilise jamais cette notion.'),
      to_jsonb(lesson.example),
      'La phrase modèle montre la notion dans un contexte complet.',
      lesson.example
    ),
    (
      3,
      'Quelle méthode aide à retenir cette notion ?',
      'Choisissez la stratégie recommandée pour votre niveau.',
      jsonb_build_array(lesson.method, 'Étudier une seule fois sans révision.', 'Éviter de produire ses propres phrases.'),
      to_jsonb(lesson.method),
      'Une pratique active et contextualisée transforme la compréhension en automatisme.',
      lesson.method
    )
  ) exercise(exercise_order, prompt, instruction, options, answer, explanation, rule)
)
insert into public.exercises (
  lesson_id,
  type,
  prompt,
  instruction,
  options,
  correct_answer,
  explanation,
  rule,
  difficulty,
  xp,
  tags
)
select
  lesson.id,
  'multiple_choice',
  lesson.prompt,
  lesson.instruction,
  lesson.options,
  lesson.answer,
  lesson.explanation,
  lesson.rule,
  lesson.difficulty,
  10 + (lesson.difficulty * 2),
  array['curriculum-400', lower(left(lesson.slug, 2))]
from exercise_blueprints lesson
where not exists (
  select 1
  from public.exercises existing
  where existing.lesson_id = lesson.id
    and existing.prompt = lesson.prompt
);
