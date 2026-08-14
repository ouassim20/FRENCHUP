-- Add a dedicated professional French pathway: 60 lessons for each CEFR
-- level, for 300 new lessons and 900 associated knowledge checks.

insert into public.modules (level_id, title, slug, description, order_index, estimated_minutes)
select
  level.id,
  'Français professionnel ' || level.code,
  lower(level.code) || '-francais-professionnel',
  case level.code
    when 'A1' then 'Les premiers échanges et repères essentiels au travail'
    when 'A2' then 'Communiquer avec autonomie dans les situations professionnelles courantes'
    when 'B1' then 'Collaborer, présenter et résoudre des situations au travail'
    when 'B2' then 'Négocier, argumenter et piloter des échanges professionnels complexes'
    else 'Communiquer avec précision, influence et maîtrise dans un environnement exigeant'
  end,
  4,
  case level.code when 'A1' then 600 when 'A2' then 720 when 'B1' then 840 when 'B2' then 960 else 1080 end
from public.levels level
where level.code in ('A1', 'A2', 'B1', 'B2', 'C1')
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  order_index = excluded.order_index,
  estimated_minutes = excluded.estimated_minutes;

with level_profiles(code, difficulty, minutes, approach, method, tip) as (
  values
    ('A1', 1, 10, 'Utiliser une phrase professionnelle simple et immédiatement réutilisable', 'Écoutez le modèle, répétez-le, puis remplacez un élément par votre information.', 'Privilégiez une phrase courte, claire et polie.'),
    ('A2', 2, 12, 'Gérer une situation professionnelle courante avec des formulations adaptées', 'Repérez l’intention, choisissez la formule utile, puis personnalisez-la.', 'Préparez deux formulations : une neutre et une plus formelle.'),
    ('B1', 3, 14, 'Communiquer avec autonomie, expliquer et faire avancer une action', 'Structurez votre message en contexte, action attendue et délai.', 'Reformulez votre message à l’oral puis à l’écrit.'),
    ('B2', 4, 16, 'Nuancer, argumenter et négocier dans un cadre professionnel complexe', 'Annoncez votre position, justifiez-la et proposez une issue concrète.', 'Adaptez le degré de formalité à la relation et à l’enjeu.'),
    ('C1', 5, 18, 'Communiquer avec précision, influence et maîtrise des implicites professionnels', 'Hiérarchisez l’information, mesurez l’effet de chaque formulation et concluez par une décision.', 'Cherchez la concision sans perdre la nuance ni la diplomatie.')
),
topic_blueprints(topic_order, topic_key, title, focus, model_sentence) as (
  values
    (1, 'premiers-contacts', 'Réussir un premier contact professionnel', 'Saluer, identifier son interlocuteur et installer un échange professionnel.', 'Bonjour, je suis ravi de faire votre connaissance.'),
    (2, 'se-presenter', 'Se présenter au travail', 'Présenter son nom, sa fonction, son équipe et son domaine.', 'Je suis chargée de la coordination des projets numériques.'),
    (3, 'presenter-entreprise', 'Présenter son entreprise', 'Décrire clairement l’activité, les clients et la valeur de son organisation.', 'Notre entreprise accompagne les PME dans leur transformation digitale.'),
    (4, 'roles-responsabilites', 'Expliquer les rôles et responsabilités', 'Distinguer une fonction, une mission et une responsabilité.', 'Je supervise le planning et je valide les livrables.'),
    (5, 'telephone', 'Téléphoner dans un contexte professionnel', 'Se présenter, demander un interlocuteur et laisser un message.', 'Pourriez-vous me mettre en relation avec le service commercial ?'),
    (6, 'visioconference', 'Participer à une visioconférence', 'Vérifier la connexion, intervenir et gérer un incident technique.', 'Je vous entends bien, mais votre caméra semble désactivée.'),
    (7, 'accueillir-visiteur', 'Accueillir un visiteur', 'Orienter un visiteur et annoncer son arrivée avec courtoisie.', 'Bienvenue, je vais prévenir Madame Benali de votre arrivée.'),
    (8, 'demander-reformulation', 'Demander de reformuler', 'Signaler une incompréhension sans interrompre la collaboration.', 'Pourriez-vous reformuler ce dernier point, s’il vous plaît ?'),
    (9, 'conversation-informelle', 'Maîtriser la conversation informelle', 'Échanger brièvement avant une réunion en restant professionnel.', 'Votre trajet s’est bien passé ?'),
    (10, 'remercier-conge', 'Remercier et prendre congé', 'Clore un échange en confirmant la prochaine étape.', 'Merci pour votre temps, je vous envoie la synthèse cet après-midi.'),

    (11, 'objet-courriel', 'Rédiger un objet de courriel efficace', 'Résumer l’action attendue dans un objet court et précis.', 'Validation requise — budget du projet Atlas.'),
    (12, 'ouverture-courriel', 'Choisir une formule d’ouverture', 'Adapter la formule d’appel à la relation professionnelle.', 'Madame, je vous contacte au sujet de notre rendez-vous.'),
    (13, 'demande-information', 'Demander une information par écrit', 'Formuler une demande précise, contextualisée et polie.', 'Pourriez-vous me confirmer la date de livraison prévue ?'),
    (14, 'confirmer-rendez-vous', 'Confirmer un rendez-vous', 'Rappeler la date, l’heure, le lieu et l’objectif.', 'Je vous confirme notre entretien mardi à 10 heures dans vos locaux.'),
    (15, 'relancer', 'Relancer avec diplomatie', 'Rappeler une demande sans adopter un ton accusateur.', 'Je me permets de revenir vers vous concernant le devis envoyé lundi.'),
    (16, 'excuse-retard', 'Présenter des excuses professionnelles', 'Reconnaître un retard, expliquer brièvement et proposer une solution.', 'Veuillez nous excuser pour ce délai ; le document vous parviendra demain.'),
    (17, 'compte-rendu', 'Rédiger un compte rendu', 'Restituer les décisions, responsabilités et échéances d’une réunion.', 'L’équipe valide la proposition et Karim transmettra le planning vendredi.'),
    (18, 'note-interne', 'Écrire une note interne', 'Transmettre une information opérationnelle à plusieurs collègues.', 'À compter de lundi, les demandes seront centralisées dans le nouvel outil.'),
    (19, 'rapport-professionnel', 'Structurer un rapport professionnel', 'Organiser un constat, une analyse et des recommandations.', 'Les données indiquent une hausse des délais ; nous recommandons un renfort temporaire.'),
    (20, 'synthese-executive', 'Rédiger une synthèse exécutive', 'Présenter rapidement les faits essentiels et la décision attendue.', 'En résumé, l’option B réduit le risque tout en respectant le budget.'),

    (21, 'vocabulaire-reunion', 'Comprendre le vocabulaire des réunions', 'Employer ordre du jour, quorum, point d’action et procès-verbal.', 'Le premier point à l’ordre du jour concerne le budget.'),
    (22, 'ordre-du-jour', 'Préparer un ordre du jour', 'Définir les objectifs, sujets, responsables et durées.', 'Nous consacrerons quinze minutes à la revue des risques.'),
    (23, 'prendre-parole', 'Prendre la parole en réunion', 'Intervenir, garder son tour et annoncer clairement son point.', 'Si vous me le permettez, j’aimerais ajouter un élément.'),
    (24, 'accord-desaccord', 'Exprimer accord et désaccord', 'Valider une idée ou la contester avec diplomatie.', 'Je partage votre analyse, mais je nuancerais la conclusion.'),
    (25, 'clarifier', 'Clarifier un point complexe', 'Vérifier une interprétation et rendre une consigne explicite.', 'Si je comprends bien, la priorité est de livrer la version pilote.'),
    (26, 'proposer-solution', 'Proposer une solution', 'Présenter une option, ses bénéfices et ses limites.', 'Nous pourrions automatiser cette étape afin de réduire les erreurs.'),
    (27, 'negocier-delai', 'Négocier un délai', 'Expliquer une contrainte et proposer une échéance réaliste.', 'Pour garantir la qualité, nous proposons de reporter la livraison à jeudi.'),
    (28, 'decisions-actions', 'Formaliser décisions et actions', 'Attribuer une action, un responsable et une date.', 'Nadia finalisera le contrat avant le 18 juin.'),
    (29, 'resoudre-conflit', 'Résoudre un désaccord', 'Reconnaître les positions et rechercher un compromis opérationnel.', 'Nous avons deux priorités différentes ; identifions d’abord notre objectif commun.'),
    (30, 'presenter-chiffres', 'Présenter des chiffres', 'Décrire une évolution, comparer des résultats et signaler une tendance.', 'Le chiffre d’affaires progresse de huit pour cent par rapport au trimestre précédent.'),

    (31, 'offre-emploi', 'Comprendre une offre d’emploi', 'Identifier les missions, compétences, conditions et critères de candidature.', 'Le poste requiert trois ans d’expérience en gestion de projet.'),
    (32, 'cv', 'Rédiger un CV en français', 'Présenter ses expériences avec des verbes d’action et des résultats.', 'Pilotage d’une équipe de six personnes et réduction des délais de vingt pour cent.'),
    (33, 'lettre-motivation', 'Écrire une lettre de motivation', 'Relier son parcours aux besoins précis d’un employeur.', 'Mon expérience en analyse répond directement aux missions décrites.'),
    (34, 'entretien-embauche', 'Réussir un entretien d’embauche', 'Présenter son parcours, ses motivations et des exemples concrets.', 'J’ai choisi ce poste parce qu’il combine coordination et relation client.'),
    (35, 'competences', 'Valoriser ses compétences', 'Distinguer savoir-faire, qualités et preuves de réussite.', 'Ma capacité d’organisation m’a permis de livrer trois projets dans les délais.'),
    (36, 'experience', 'Raconter une expérience professionnelle', 'Structurer une situation, une action et un résultat.', 'Face au retard, j’ai réorganisé les priorités et sécurisé la livraison.'),
    (37, 'salaire-conditions', 'Parler du salaire et des conditions', 'Aborder rémunération, avantages et disponibilité avec tact.', 'Compte tenu de mon expérience, je vise une rémunération dans cette fourchette.'),
    (38, 'integration-poste', 'Réussir son intégration', 'Demander des repères, comprendre les usages et créer des contacts.', 'À qui puis-je m’adresser pour valider cette procédure ?'),
    (39, 'objectifs-performance', 'Parler des objectifs et performances', 'Définir un indicateur, commenter un résultat et fixer une priorité.', 'Notre objectif est de réduire le temps de réponse à moins de deux jours.'),
    (40, 'formation-continue', 'Présenter un besoin de formation', 'Justifier une compétence à développer et son bénéfice.', 'Cette formation renforcerait mon autonomie sur les analyses avancées.'),

    (41, 'gestion-projet', 'Présenter un projet', 'Expliquer le contexte, l’objectif, le périmètre et les livrables.', 'Le projet vise à simplifier le parcours client en six mois.'),
    (42, 'priorites', 'Gérer les priorités', 'Classer les tâches selon leur urgence, impact et dépendances.', 'La correction de sécurité passe avant les améliorations visuelles.'),
    (43, 'risques', 'Communiquer sur les risques', 'Décrire un risque, sa probabilité, son impact et sa réponse.', 'Le principal risque concerne le délai fournisseur ; un second prestataire est identifié.'),
    (44, 'budget', 'Parler d’un budget', 'Présenter les coûts, écarts, économies et arbitrages.', 'Nous restons dans l’enveloppe malgré une hausse des coûts logistiques.'),
    (45, 'coordination-equipe', 'Coordonner une équipe', 'Partager l’avancement, les dépendances et les besoins de soutien.', 'L’équipe design attend la validation du contenu avant de finaliser les écrans.'),
    (46, 'delegation', 'Déléguer une mission', 'Définir le résultat attendu, l’autonomie et le suivi.', 'Je vous confie la préparation du dossier ; faisons un point mercredi.'),
    (47, 'feedback', 'Donner un feedback constructif', 'Décrire un fait, son impact et une piste d’amélioration.', 'Votre analyse est solide ; une conclusion plus courte renforcerait son impact.'),
    (48, 'leadership', 'Communiquer en leader', 'Donner du sens, mobiliser et reconnaître les contributions.', 'Notre priorité est claire, et chacun connaît désormais son rôle.'),
    (49, 'conduite-changement', 'Accompagner le changement', 'Expliquer une évolution, répondre aux inquiétudes et faciliter l’adoption.', 'Ce nouvel outil supprimera les doubles saisies et un accompagnement est prévu.'),
    (50, 'teletravail', 'Collaborer à distance', 'Fixer des règles de disponibilité, de suivi et de communication.', 'Je serai joignable le matin et je mettrai le tableau de suivi à jour chaque soir.'),

    (51, 'relation-client', 'Établir une relation client', 'Créer un climat de confiance et cadrer la collaboration.', 'Pour bien vous accompagner, commençons par préciser vos priorités.'),
    (52, 'besoin-client', 'Comprendre le besoin client', 'Questionner les objectifs, contraintes, critères et utilisateurs.', 'Quel résultat souhaitez-vous obtenir à la fin du trimestre ?'),
    (53, 'presenter-produit', 'Présenter un produit ou service', 'Relier les caractéristiques aux bénéfices pour le client.', 'Cette fonction automatise le suivi et vous fait gagner plusieurs heures par semaine.'),
    (54, 'proposition-commerciale', 'Construire une proposition commerciale', 'Présenter le besoin, la solution, le prix et le calendrier.', 'Notre proposition comprend le déploiement, la formation et trois mois de support.'),
    (55, 'negocier-prix', 'Négocier un prix', 'Défendre la valeur, proposer une contrepartie et conclure.', 'Nous pouvons ajuster le tarif si l’engagement porte sur deux ans.'),
    (56, 'reclamation-client', 'Traiter une réclamation', 'Écouter, reconnaître le problème et annoncer une résolution.', 'Je comprends votre mécontentement et je vérifie immédiatement votre dossier.'),
    (57, 'service-apres-vente', 'Assurer le suivi après-vente', 'Vérifier la satisfaction et résoudre un problème d’utilisation.', 'Le service fonctionne-t-il désormais comme prévu ?'),
    (58, 'fidelisation', 'Fidéliser un client', 'Faire un bilan, anticiper les besoins et proposer la prochaine valeur.', 'Au vu de vos résultats, nous pourrions étendre la solution à votre seconde équipe.'),
    (59, 'reseau-professionnel', 'Développer son réseau professionnel', 'Se présenter, créer un lien et proposer de rester en contact.', 'Votre intervention m’a beaucoup intéressé ; accepteriez-vous que nous échangions ?'),
    (60, 'pitch', 'Présenter un pitch professionnel', 'Expliquer un problème, une solution et sa valeur en moins d’une minute.', 'Nous aidons les équipes commerciales à préparer leurs rendez-vous deux fois plus vite.')
),
prepared_lessons as (
  select
    profile.*,
    topic.*,
    lower(profile.code) || '-pro-' || topic.topic_key as slug,
    lower(profile.code) || '-francais-professionnel' as module_slug
  from level_profiles profile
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
    'introduction', lesson.approach || '. Cette leçon professionnelle porte sur « ' || lesson.title || ' ».',
    'rules', jsonb_build_array(
      jsonb_build_object('title', 'Objectif professionnel', 'content', lesson.focus),
      jsonb_build_object('title', 'Méthode', 'content', lesson.method),
      jsonb_build_object('title', 'Registre', 'content', lesson.tip)
    ),
    'examples', jsonb_build_array(
      jsonb_build_object('correct', lesson.model_sentence, 'explanation', 'Cette formulation constitue un modèle adapté à la situation professionnelle étudiée.')
    ),
    'notes', jsonb_build_array(lesson.tip),
    'summary', jsonb_build_array(lesson.focus, lesson.method)
  ),
  lesson.difficulty,
  lesson.minutes,
  lesson.topic_order,
  true
from prepared_lessons lesson
join public.modules module on module.slug = lesson.module_slug
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  content_json = excluded.content_json,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  order_index = excluded.order_index,
  published = true;

with level_profiles(code, method) as (
  values
    ('A1', 'Écoutez le modèle, répétez-le, puis remplacez un élément par votre information.'),
    ('A2', 'Repérez l’intention, choisissez la formule utile, puis personnalisez-la.'),
    ('B1', 'Structurez votre message en contexte, action attendue et délai.'),
    ('B2', 'Annoncez votre position, justifiez-la et proposez une issue concrète.'),
    ('C1', 'Hiérarchisez l’information, mesurez l’effet de chaque formulation et concluez par une décision.')
),
professional_lessons as (
  select
    lesson.id,
    lesson.slug,
    lesson.title,
    lesson.content_json->'rules'->0->>'content' as focus,
    lesson.content_json->'examples'->0->>'correct' as model_sentence,
    profile.method,
    lesson.difficulty
  from public.lessons lesson
  join level_profiles profile on profile.code = upper(left(lesson.slug, 2))
  where lesson.slug ~ '^(a1|a2|b1|b2|c1)-pro-'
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
  from professional_lessons lesson
  cross join lateral (values
    (
      1,
      'Quel est l’objectif de la leçon « ' || lesson.title || ' » ?',
      'Choisissez l’objectif professionnel annoncé.',
      jsonb_build_array(lesson.focus, 'Employer le registre familier dans toutes les situations.', 'Éviter toute formulation complète.'),
      to_jsonb(lesson.focus),
      'L’objectif décrit la compétence professionnelle travaillée dans cette leçon.',
      lesson.focus
    ),
    (
      2,
      'Quelle formulation sert de modèle professionnel ?',
      'Sélectionnez la phrase adaptée au contexte.',
      jsonb_build_array(lesson.model_sentence, 'Salut, fais ça vite.', 'Je ne donne aucune information utile.'),
      to_jsonb(lesson.model_sentence),
      'La phrase modèle combine clarté, contexte et registre professionnel.',
      lesson.model_sentence
    ),
    (
      3,
      'Quelle méthode favorise une communication efficace ?',
      'Choisissez la stratégie recommandée pour ce niveau.',
      jsonb_build_array(lesson.method, 'Mémoriser sans adapter la formulation.', 'Ajouter des détails sans hiérarchie.'),
      to_jsonb(lesson.method),
      'Une méthode structurée aide à transférer la formulation vers une situation réelle.',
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
  12 + (lesson.difficulty * 2),
  array['francais-professionnel', lower(left(lesson.slug, 2))]
from exercise_blueprints lesson
where not exists (
  select 1
  from public.exercises existing
  where existing.lesson_id = lesson.id
    and existing.prompt = lesson.prompt
);
