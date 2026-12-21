/* Tout ce que dit l'application. À FAIRE RELIRE par une personne qualifiée avant toute diffusion.
   ETAPES → pages. Une page : n = niveau (fort : indispensable · bien : recommandé · non : à éviter · info), image = scène de scenes.js,
   v = phrases dites par la voix, [numéro du point éclairé sur l'image, texte] ; {h, f} = version homme / femme ; dire = formules ; plus = détails et sources.
   Toute phrase modifiée doit être réenregistrée (voir CLAUDE.md). */
const FORMULES = {
  niyya: { nom: 'L’intention', ar: ['لَبَّيْكَ اللَّهُمَّ بِعُمْرَةٍ'], ph: ['Labbayka Allâhoumma bi-‘oumra'], fr: 'Me voici, ô Allah, pour une Omra.', src: 'iqa' },
  condition: { nom: 'Si on craint un empêchement', ar: ['إِنْ حَبَسَنِي حَابِسٌ', 'فَمَحِلِّي حَيْثُ حَبَسْتَنِي'], ph: ['In habasanî hâbisoun', 'fa-mahillî haythou habastanî'], fr: 'Si quelque chose me retient, je sortirai de l’ihram là où Tu m’auras retenu.', src: 'iqa' },
  talbiya: { nom: 'La talbiya', ar: ARABE.talbiya, ph: ['Labbayka Allâhoumma labbayk', 'labbayka lâ charîka laka labbayk', 'inna l-hamda wa n-ni‘mata laka wa l-moulk', 'lâ charîka lak'], fr: 'Me voici, ô Allah, me voici. Tu n’as pas d’associé, me voici. La louange, les bienfaits et la royauté sont à Toi. Tu n’as pas d’associé.', src: 'hisn' },
  entree: { nom: 'Entrer à la mosquée', ar: ARABE.entree, ph: ['Bismillâh, wa s-salâtou wa s-salâmou ‘alâ rasoûli llâh', 'Allâhoumma ftah lî abwâba rahmatik'], fr: 'Au nom d’Allah, prière et salut sur le Messager d’Allah. Ô Allah, ouvre-moi les portes de Ta miséricorde.', src: 'hisn' },
  takbir: { nom: 'Devant la Pierre noire', ar: ['اللَّهُ أَكْبَرُ'], ph: ['Allâhou akbar'], fr: 'Allah est le plus grand.', src: 'iqa' },
  rabbana: { nom: 'Entre les deux coins', coran: 'rabbana', ph: ['Rabbanâ âtinâ fi d-dounyâ hasanatan wa fi l-âkhirati hasanatan wa qinâ ‘adhâba n-nâr'], fr: 'Seigneur ! Accorde-nous belle part ici-bas, et belle part aussi dans l’au-delà ; et protège-nous du châtiment du Feu !', src: 'Coran, sourate 2, verset 201' },
  maqam: { nom: 'Vers la station d’Ibrahim', coran: 'maqam', ph: ['Wa ttakhidhoû min maqâmi Ibrâhîma mousallâ'], fr: 'Adoptez donc pour lieu de prière ce lieu où Abraham se tint debout.', src: 'Coran, sourate 2, extrait du verset 125' },
  versetsafa: { nom: 'En arrivant à Safa', coran: 'versetsafa', ph: ['Inna s-Safâ wa l-Marwata min cha‘âiri llâh'], fr: 'Safa et Marwa sont vraiment parmi les lieux sacrés d’Allah.', src: 'Coran, sourate 2, début du verset 158' },
  commence: { nom: 'Juste après le verset', ar: ARABE.commence, ph: ['Abda-ou bimâ bada-a llâhou bih'], fr: 'Je commence par ce par quoi Allah a commencé.', src: 'hisn' },
  safa: { nom: 'Sur Safa et sur Marwa', ar: ARABE.safa, ph: ['Lâ ilâha illa llâhou wahdahou lâ charîka lah', 'lahou l-moulkou wa lahou l-hamdou wa houwa ‘alâ koulli chay-in qadîr', 'lâ ilâha illa llâhou wahdah', 'anjaza wa‘dah, wa nasara ‘abdah, wa hazama l-ahzâba wahdah'], fr: 'Il n’y a de dieu qu’Allah, seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de tout. Il n’y a de dieu qu’Allah, seul. Il a tenu Sa promesse, secouru Son serviteur, et vaincu seul les coalisés.', src: 'hisn' },
  sortie: { nom: 'Sortir de la mosquée', ar: ARABE.sortie, ph: ['Bismillâh, wa s-salâtou wa s-salâmou ‘alâ rasoûli llâh', 'Allâhoumma innî as-alouka min fadlik'], fr: 'Au nom d’Allah, prière et salut sur le Messager d’Allah. Ô Allah, je Te demande de Ta grâce.', src: 'hisn' },
};

const ETAPES = [
  { id: 'preparer', nom: 'Se préparer', pages: [
    { t: 'La Omra en quatre gestes', n: 'fort', image: 'quatre', v: [
      [0, 'Bienvenue. La Omra se fait en quatre grands gestes, toujours dans cet ordre.'],
      [1, 'Un. On se met en ihram, avec l’intention.'],
      [2, 'Deux. On tourne sept fois autour de la Kaaba.'],
      [3, 'Trois. On marche sept fois entre Safa et Marwa.'],
      [4, 'Quatre. On coupe ses cheveux.'],
      [0, 'Je vous montre tout, pas à pas.']],
      plus: ['Le tawaf est un pilier pour toutes les écoles. L’ihram et le sa’i sont des piliers chez les malikites, les chafiites et les hanbalites. Chez les hanafites, l’ihram est une condition et le sa’i une obligation.', 'Couper les cheveux est un pilier chez les chafiites, une obligation chez les autres.'], src: ['ifta', 'fiqh4', 'iqa'] },
    { t: 'Avant de partir', n: 'info', image: 'papiers', v: [
      [0, 'Avant de partir, préparez vos papiers.'],
      [1, 'Votre visa et votre passeport.'],
      [2, 'Votre permis de Omra. On le prend sur le téléphone, avec l’application Nusuk.'],
      [3, 'Vos médicaments, et l’adresse de votre hôtel.'],
      [0, 'Faites cette Omra pour Allah seul, pas pour être vu.']],
      plus: ['Les règles de visa, de vaccins et de permis changent : vérifiez-les sur les sites officiels avant de partir.'], src: ['iqa'] },
    { t: 'Dans le sac', n: 'info', image: 'sac', v: [
      [0, 'Voici ce qu’il faut emporter.'],
      [1, { h: 'Deux grands tissus blancs, sans couture.', f: 'Des vêtements amples, et un foulard.' }],
      [2, { h: 'Des sandales ouvertes.', f: 'Des chaussures confortables.' }],
      [3, 'Du savon sans parfum.'],
      [4, 'Une petite paire de ciseaux, pour la fin. En avion, mettez-la dans la valise en soute.']], src: ['iqa', 'web'] },
  ] },
  { id: 'laver', nom: 'Se laver', pages: [
    { t: 'Ongles et poils, avant', n: 'bien', image: 'ongles', v: [
      [0, 'Avant de vous laver, préparez votre corps.'],
      [1, 'Coupez vos ongles, si besoin.'],
      [2, 'Enlevez les poils, si besoin.'],
      [0, 'Faites-le maintenant. Pendant l’ihram, ce sera interdit.']], src: ['web'] },
    { t: 'Le grand lavage', n: 'bien', image: 'douche', v: [
      [1, 'Lavez tout votre corps. C’est le ghusl.'],
      [0, { h: 'C’est recommandé avant l’ihram.', f: 'C’est recommandé avant l’ihram, même si vous avez vos règles.' }],
      [2, { h: 'Vous pouvez mettre du parfum sur votre corps, maintenant seulement. Jamais sur les tissus de l’ihram.', f: 'Ne mettez pas de parfum. Il sera interdit pendant l’ihram.' }]],
      plus: ['Se parfumer le corps avant l’ihram (hommes) est rapporté par Al-Boukhari et Mouslim. Des savants, notamment malikites, demandent qu’il n’en reste pas de trace : dans le doute, n’en mettez pas.'], src: ['iqa'] },
  ] },
  { id: 'habits', nom: 'S’habiller', pages: [
    { t: 'La tenue de l’ihram', n: 'fort', image: 'tenue', v: [
      [0, { h: 'Habillez-vous comme sur l’image.', f: 'Une femme garde ses vêtements habituels, amples et couvrants.' }],
      [1, { h: 'Un tissu blanc autour de la taille.', f: 'Le foulard couvre les cheveux.' }],
      [2, { h: 'Un tissu blanc sur les épaules.', f: 'Le visage reste découvert, sans niqab.' }],
      [3, { h: 'Des sandales. Pas de chaussettes, pas de chaussures fermées.', f: 'Les mains restent sans gants.' }],
      [4, { h: 'La tête reste nue.', f: 'La couleur est libre. Le blanc n’est pas obligatoire.' }]],
      plus: ['Homme : ni chemise, ni pantalon, ni sous-vêtement cousu à la forme du corps. Une ceinture est permise.', 'Femme : devant des hommes étrangers, elle peut rabattre son voile sur son visage.'], src: ['web', 'iqi'] },
  ] },
  { id: 'intention', nom: 'L’intention', pages: [
    { t: 'La limite : le miqat', n: 'fort', image: 'miqat', v: [
      [0, 'Autour de La Mecque, il y a une limite. On l’appelle le miqat. Il faut être en ihram avant de la passer.'],
      [1, 'En avion, mettez votre tenue avant de monter, ou pendant le vol.'],
      [2, 'Quand l’avion arrive près de la limite, faites votre intention. Écoutez l’annonce. Vous pouvez la faire un peu avant, pour être sûr.'],
      [3, 'À Djeddah, c’est trop tard : la limite est déjà passée.']],
      plus: ['Celui qui passe le miqat sans ihram doit y revenir, ou offrir un sacrifice : demandez à un savant.', 'Quelques savants ont autorisé l’ihram à Djeddah pour les voyageurs en avion. La plupart le refusent.', 'Si vous venez de Médine, le miqat est à Dhoul-Houlayfa (Abyar Ali).'], src: ['avion', 'web2'] },
    { t: 'Dire l’intention', n: 'fort', image: 'intention', dire: ['niyya'], v: [
      [1, 'Dans votre cœur, décidez de faire la Omra pour Allah.'],
      [2, 'Puis dites cette phrase.'],], plus: ['Si c’est l’heure, priez avant la prière obligatoire. Sinon, deux rak’at sont recommandées, sauf pour une femme qui a ses règles.'], src: ['iqa'] },
    { t: 'Malade, ou inquiet ?', n: 'info', image: 'malade', dire: ['condition'], v: [
      [0, 'Cette page est seulement pour celui qui est malade, ou qui craint de ne pas pouvoir finir.'],
      [1, 'Juste après l’intention, ajoutez cette phrase.'],
      [0, 'Ainsi, si vous êtes empêché, vous pourrez sortir de l’ihram.']], src: ['iqa'] },
    { t: 'La talbiya', n: 'bien', image: 'talbiya', dire: ['talbiya'], v: [
      [1, { h: 'Maintenant, dites la talbiya, à voix haute.', f: 'Maintenant, dites la talbiya, à voix basse.' }],
      [2, 'Répétez-la souvent, sur la route, jusqu’au début du tawaf.']],
      plus: ['Dites-la au moins une fois avec l’intention. Selon les écoles : condition de l’ihram chez les hanafites, obligation chez les malikites, recommandée chez les chafiites et les hanbalites.'], src: ['iqa', 'talb'] },
  ] },
  { id: 'interdits', nom: 'Les interdits', pages: [
    { t: 'Interdit pour tous', n: 'non', image: 'interdits', v: [
      [0, 'Vous êtes en ihram. Voici ce qui est interdit jusqu’à la fin.'],
      [1, 'Couper ses cheveux, ses poils ou ses ongles.'],
      [2, 'Mettre du parfum.'],
      [3, 'Les relations entre époux, et ce qui y mène.'],
      [4, 'Se marier, ou demander en mariage.'],
      [5, 'Chasser un animal.'],
      [6, 'Se disputer, et dire du mal.']], src: ['iqi', 'web'] },
    { t: 'Interdit pour vous', n: 'non', image: 'interditsexe', v: [
      [0, { h: 'Pour les hommes, trois choses en plus.', f: 'Pour les femmes, deux choses en plus.' }],
      [1, { h: 'Pas de vêtement cousu : ni chemise, ni pantalon.', f: 'Le niqab, qui couvre le visage.' }],
      [2, { h: 'Rien de posé sur la tête : ni bonnet, ni casquette, ni turban.', f: 'Les gants.' }],
      [3, { h: 'Pas de chaussettes.', f: 'Devant des hommes étrangers, vous pouvez rabattre votre voile sur le visage.' }]], src: ['web', 'jo'] },
    { t: 'Ce qui est permis', n: 'info', image: 'permis', v: [
      [0, 'Ceci est permis pendant l’ihram.'],
      [1, 'Se laver, avec un savon sans parfum.'],
      [2, 'Se protéger du soleil avec un parapluie.'],
      [3, 'Porter un petit sac, ou une ceinture.']], src: ['web'] },
    { t: 'Si vous vous trompez', n: 'info', image: 'erreur', v: [
      [0, 'Vous avez oublié, ou vous ne saviez pas ?'],
      [1, 'Arrêtez tout de suite.'],
      [2, 'Puis demandez à un savant. Votre guide peut vous aider.']],
      plus: ['Beaucoup de savants disent qu’il n’y a rien à payer en cas d’oubli ou d’ignorance. Pour les cheveux et les ongles, d’autres demandent une compensation, même par oubli.', 'Fait exprès : il y a une compensation (jeûner, nourrir des pauvres ou sacrifier).'], src: ['fidya', 'web', 'jo'] },
  ] },
  { id: 'mosquee', nom: 'La mosquée', pages: [
    { t: 'Être en ablutions', n: 'fort', image: 'ablutions', v: [
      [1, 'Avant le tawaf, faites vos ablutions.'],
      [0, { h: 'Il faut les garder pendant tout le tawaf.', f: 'Il faut les garder pendant tout le tawaf.' }],
      [2, { h: 'Vos vêtements doivent être propres.', f: 'Si vous avez vos règles, attendez. Restez en ihram. Quand elles sont finies, lavez-vous, puis faites le tawaf.' }]],
      plus: ['Pour la majorité des savants, les ablutions sont une condition : sans elles, le tawaf ne compte pas. Chez les hanafites, c’est une obligation.'], src: ['purete', 'regles'] },
    { t: 'Entrer du pied droit', n: 'bien', image: 'entrer', dire: ['entree'], v: [
      [1, 'Entrez dans la mosquée avec le pied droit.'],
      [2, 'En entrant, dites ceci.']], src: ['hisn', 'iqa'] },
  ] },
  { id: 'tawaf', nom: 'Le tawaf', pages: [
    { t: 'Découvrir l’épaule', n: 'bien', image: 'epaule', pour: 'h', v: [
      [1, 'Passez le tissu sous votre bras droit.'],
      [2, 'Posez le bout sur votre épaule gauche. L’épaule droite est nue.'],
      [0, 'C’est seulement pendant le tawaf.']],
      plus: ['C’est l’idtiba’ : recommandé chez les hanafites, les chafiites et les hanbalites. Les malikites ne le font pas et gardent les deux épaules couvertes. Dans tous les cas, le tawaf est valable.'], src: ['idt', 'iqa'] },
    { t: 'Le chemin du tawaf', n: 'fort', image: 'plan', v: [
      [0, 'Regardez le chemin, vu du ciel.'],
      [1, 'On commence ici, au coin de la Pierre noire.'],
      [2, 'On avance avec la Kaaba toujours à sa gauche.'],
      [3, 'On passe à l’extérieur du petit mur rond.'],
      [4, 'Ici, c’est le coin yéménite.'],
      [1, 'De retour à la Pierre noire, un tour est fini. Il en faut sept.']], src: ['iqa', 'err'] },
    { t: 'Saluer la Pierre noire', n: 'bien', image: 'pierre', dire: ['takbir'], v: [
      [1, 'Tournez-vous vers la Pierre noire.'],
      [2, 'Levez la main droite vers elle, et dites :'],],
      apres: [[0, 'Même de loin, cela suffit. Ne poussez personne.'], [0, 'Faites ce geste au début de chaque tour. Et arrêtez la talbiya.']],
      plus: ['S’il y a de la place et sans gêner personne, on peut la toucher et l’embrasser. Ce n’est pas obligatoire : le tawaf est valable sans cela.'], src: ['iqa', 'err'] },
    { t: 'Marcher et invoquer', n: 'bien', image: 'marcher', v: [
      [1, { h: 'Pendant les trois premiers tours, marchez à petits pas rapides, s’il y a de la place.', f: 'Marchez normalement, pendant les sept tours.' }],
      [0, { h: 'Puis marchez normalement pendant les quatre derniers.', f: 'Les pas rapides sont seulement pour les hommes.' }],
      [2, 'Parlez à Allah avec vos mots, dans votre langue.'],
      [0, 'Il n’y a pas de phrase obligatoire pour chaque tour.']], src: ['iqa', 'err'] },
    { t: 'Entre les deux coins', n: 'bien', image: 'coins', dire: ['rabbana'], v: [
      [1, 'Au coin yéménite, touchez le mur avec la main droite, si c’est facile. Sinon, continuez sans faire de signe.'],
      [2, 'Puis, jusqu’à la Pierre noire, dites cette parole du Coran.']], src: ['iqa', 'hisn'] },
    { t: 'Les erreurs à éviter', n: 'non', image: 'erreurstawaf', v: [
      [0, 'Attention à ces erreurs.'],
      [1, 'Ne passez pas entre la Kaaba et le petit mur rond. Ce tour ne compterait pas.'],
      [2, 'Ne poussez pas pour toucher la Pierre noire.'],
      [3, 'Ne frottez pas les autres murs de la Kaaba.']], src: ['err'] },
    { t: 'Compter les sept tours', n: 'fort', image: 'compteur', compteur: 'tours', v: [
      [0, 'À chaque tour fini, appuyez sur le gros bouton. Je compte avec vous.']], src: ['iqa'] },
  ] },
  { id: 'priere', nom: 'Deux rak’at', pages: [
    { t: 'La station d’Ibrahim', n: 'bien', image: 'maqam', dire: ['maqam'], v: [
      [0, { h: 'Le tawaf est fini. Couvrez vos deux épaules.', f: 'Le tawaf est fini.' }],
      [1, 'Allez vers la station d’Ibrahim. C’est la petite vitrine dorée, devant la Kaaba.'],
      [0, 'En y allant, dites cette parole du Coran.']], src: ['iqa'] },
    { t: 'Prier deux rak’at', n: 'bien', image: 'prier', v: [
      [1, 'Priez deux rak’at derrière la station, s’il y a de la place.'],
      [2, 'S’il y a trop de monde, priez plus loin. Partout dans la mosquée, c’est bon.'],
      [3, 'Après la Fatiha, lisez la sourate Al-Kafiroune, puis dans la deuxième, la sourate Al-Ikhlas. Si vous ne les connaissez pas, lisez ce que vous savez.']],
      plus: ['Ces deux rak’at sont une obligation chez les hanafites et recommandées chez d’autres savants : ne les laissez pas.'], src: ['rak', 'rakh', 'iqa'] },
  ] },
  { id: 'zamzam', nom: 'Zamzam', pages: [
    { t: 'Boire l’eau de Zamzam', n: 'bien', image: 'zamzam', v: [
      [1, 'Buvez de l’eau de Zamzam.'],
      [2, 'Demandez à Allah ce que vous voulez, avec vos mots.'],
      [0, 'C’est recommandé, pas obligatoire.']],
      plus: ['Il y a des fontaines partout dans la mosquée.'], src: ['zam'] },
  ] },
  { id: 'sai', nom: 'Le sa’i', pages: [
    { t: 'Le chemin du sa’i', n: 'fort', image: 'plansai', v: [
      [0, 'Le sa’i, c’est marcher entre deux collines.'],
      [1, 'On commence toujours ici, à Safa.'],
      [2, 'On marche jusqu’à Marwa. Voilà un trajet.'],
      [3, 'On revient à Safa. Cela fait deux trajets.'],
      [2, 'Il en faut sept. Le dernier se termine à Marwa.']],
      plus: ['Les ablutions sont préférables pour le sa’i, mais pas indispensables.'], src: ['iqa', 'chaf'] },
    { t: 'En arrivant à Safa', n: 'bien', image: 'versSafa', dire: ['versetsafa', 'commence'], v: [
      [1, 'En approchant de Safa, dites ceci. Une seule fois, au début.']], src: ['iqa', 'hisn'] },
    { t: 'Sur Safa', n: 'bien', image: 'surSafa', dire: ['takbir', 'safa'], v: [
      [1, 'Montez un peu sur Safa, et tournez-vous vers la Kaaba.'],
      [2, 'Levez les mains, comme pour demander.'],
      [0, 'Dites trois fois : Allahou akbar. Puis cette parole.']],
      apres: [[0, 'Ensuite, demandez à Allah ce que vous voulez. Répétez la parole trois fois, et faites pareil à Marwa.']],
      plus: ['Entre la première et la deuxième fois, et entre la deuxième et la troisième, on fait ses propres demandes.'], src: ['iqa', 'hisn'] },
    { t: 'Les lumières vertes', n: 'bien', image: 'vert', v: [
      [1, 'Marchez normalement.'],
      [2, { h: 'Entre les deux lumières vertes, les hommes courent doucement, sans gêner personne.', f: 'Entre les deux lumières vertes, les hommes courent. Les femmes marchent normalement.' }],
      [3, 'Après, marchez de nouveau normalement.'],
      [0, 'Pendant la marche, invoquez Allah avec vos mots.']], src: ['iqa', 'err'] },
    { t: 'Les erreurs à éviter', n: 'non', image: 'erreurssai', v: [
      [0, 'Attention à ces erreurs.'],
      [1, 'Ne commencez pas par Marwa.'],
      [2, 'Un aller et un retour, ce n’est pas un trajet : c’est deux.'],
      [3, 'Ne courez pas pendant tout le chemin.']], src: ['iqa', 'err'] },
    { t: 'Compter les sept trajets', n: 'fort', image: 'compteur', compteur: 'trajets', v: [
      [0, 'À chaque arrivée, à Marwa ou à Safa, appuyez sur le gros bouton. Je compte avec vous.']], src: ['iqa'] },
  ] },
  { id: 'cheveux', nom: 'Les cheveux', pages: [
    { t: 'Couper les cheveux', n: 'fort', image: 'cheveux', v: [
      [0, { h: 'Le sa’i est fini. Maintenant, coupez vos cheveux.', f: 'Le sa’i est fini. Maintenant, coupez un peu vos cheveux.' }],
      [1, { h: 'Le mieux : raser toute la tête.', f: 'Rassemblez vos cheveux dans la main.' }],
      [2, { h: 'Sinon, raccourcissez les cheveux, sur toute la tête.', f: 'Coupez au bout, la longueur d’une phalange de doigt.' }],
      [0, { h: 'Ne coupez pas seulement quelques mèches.', f: 'Une femme ne se rase pas la tête. Faites-le à l’abri des regards.' }]],
      plus: ['Les malikites et les hanbalites demandent de couper sur toute la tête. Chez les chafiites, trois cheveux suffisent au minimum. Le plus sûr est de couper partout.'], src: ['iqa', 'chev', 'ifta'] },
  ] },
  { id: 'fin', nom: 'C’est fini', pages: [
    { t: 'Votre Omra est terminée', n: 'info', image: 'fin', v: [
      [0, 'Votre Omra est terminée. Qu’Allah l’accepte.'],
      [1, 'Vous n’êtes plus en ihram. Vous pouvez remettre vos vêtements, et du parfum.']], src: ['iqa'] },
    { t: 'Sortir de la mosquée', n: 'bien', image: 'sortir', dire: ['sortie'], v: [
      [1, 'Sortez avec le pied gauche.'],
      [2, 'En sortant, dites ceci.']], src: ['hisn'] },
  ] },
];

/* Boutons d'aide : en cas de problème sur place */
const AIDES = [
  { t: 'Je ne sais plus combien de tours', image: 'aideDoute', v: [[0, 'Vous ne savez plus combien de tours vous avez faits ?'], [1, 'Prenez le plus petit nombre. Si vous hésitez entre quatre et cinq, comptez quatre, et continuez.']], plus: ['Si le doute vient après avoir fini, on n’en tient pas compte.'], src: ['doute'] },
  { t: 'J’ai perdu mes ablutions', image: 'ablutions', v: [[0, 'Vous avez perdu vos ablutions pendant le tawaf ?'], [1, 'Sortez, et refaites vos ablutions.'], [0, 'Puis revenez. Le plus sûr est de recommencer les sept tours.']], plus: ['Malikites et hanbalites : on recommence le tawaf. Hanafites et chafiites : on peut continuer là où l’on s’était arrêté.', 'Pendant le sa’i, on peut continuer sans ablutions.'], src: ['purete', 'chaf'] },
  { t: 'C’est l’heure de la prière', image: 'prier', v: [[0, 'La prière commence pendant vos tours ?'], [1, 'Arrêtez-vous, et priez avec tout le monde.'], [0, 'Ensuite, reprenez où vous étiez.']], src: ['suite'] },
  { t: 'Je suis fatigué ou malade', image: 'aideFatigue', v: [[0, 'Vous êtes fatigué, ou malade ?'], [1, 'Vous pouvez faire le tawaf et le sa’i en fauteuil roulant.'], [2, 'Buvez, et reposez-vous un peu. Mais ne coupez pas trop longtemps.']], src: ['fauteuil', 'suite'] },
  { t: 'J’ai mes règles', image: 'aideRegles', pour: 'f', v: [[0, 'Vous avez vos règles ?'], [1, 'Vous pouvez entrer en ihram, et dire la talbiya.'], [2, 'Mais attendez la fin pour le tawaf. Restez en ihram, puis lavez-vous.'], [0, 'Si elles arrivent après le tawaf, vous pouvez faire le sa’i.']], src: ['regles'] },
  { t: 'Je suis perdu', image: 'aidePerdu', v: [[0, 'Vous êtes perdu ? Restez calme.'], [1, 'Montrez l’adresse de votre hôtel à un agent de la mosquée.'], [2, 'Appelez votre groupe avec votre téléphone.']] },
];

/* Révision à l'oreille : la voix dit une phrase DÉJÀ présente dans le guide, on touche la bonne image. Rien de nouveau sur le plan religieux.
   apres : on montre une image, on cherche celle qui vient ensuite. */
const QUIZ = [
  { image: 'douche', v: 'Lavez tout votre corps. C’est le ghusl.' },
  { image: 'miqat', v: 'En avion, mettez votre tenue avant de monter, ou pendant le vol.' },
  { image: 'intention', v: 'Dans votre cœur, décidez de faire la Omra pour Allah.' },
  { image: 'interdits', v: 'Vous êtes en ihram. Voici ce qui est interdit jusqu’à la fin.' },
  { image: 'permis', v: 'Se protéger du soleil avec un parapluie.' },
  { image: 'ablutions', v: 'Avant le tawaf, faites vos ablutions.' },
  { image: 'entrer', v: 'Entrez dans la mosquée avec le pied droit.' },
  { image: 'epaule', pour: 'h', v: 'Passez le tissu sous votre bras droit.' },
  { image: 'pierre', v: 'Tournez-vous vers la Pierre noire.' },
  { image: 'erreurstawaf', v: 'Ne passez pas entre la Kaaba et le petit mur rond. Ce tour ne compterait pas.' },
  { image: 'prier', v: 'Priez deux rak’at derrière la station, s’il y a de la place.' },
  { image: 'zamzam', v: 'Buvez de l’eau de Zamzam.' },
  { image: 'surSafa', v: 'Montez un peu sur Safa, et tournez-vous vers la Kaaba.' },
  { image: 'vert', v: { h: 'Entre les deux lumières vertes, les hommes courent doucement, sans gêner personne.', f: 'Entre les deux lumières vertes, les hommes courent. Les femmes marchent normalement.' } },
  { image: 'cheveux', v: { h: 'Le sa’i est fini. Maintenant, coupez vos cheveux.', f: 'Le sa’i est fini. Maintenant, coupez un peu vos cheveux.' } },
  { image: 'plan', apres: 'ablutions' },
  { image: 'prier', apres: 'plan' },
  { image: 'cheveux', apres: 'plansai' },
];

/* Phrases de l'application */
const PHRASES = {
  choix: 'Êtes-vous un homme, ou une femme ? Touchez l’image.',
  accueil: 'Touchez le grand bouton vert pour commencer.',
  reprise: 'Touchez le bouton vert pour continuer là où vous étiez.',
  internet: 'Pour entendre ce verset, il faut Internet.',
  aide: 'Quel est votre problème ? Touchez une image.',
  paroles: 'Voici toutes les paroles. Touchez une image pour écouter.',
  pasfini: 'Vous n’avez pas encore fini de compter. Pour passer quand même, appuyez encore une fois.',
  recommencer: 'Voulez-vous tout recommencer ? Vert pour oui. Rouge pour non.',
  veutdire: 'Cela veut dire :',
  quiz: 'Écoutez, puis touchez la bonne image.',
  apres: 'Regardez cette image. Qu’est-ce qui vient juste après ?',
  juste: 'Bravo, c’est juste.',
  oui: 'Oui, c’est bien ça.',
  encore: 'Pas encore. Écoutez bien.',
  quizfini: 'Bravo. La révision est terminée.',
};
const TOURS = ['On recommence à zéro.', 'Un tour. Il en reste six.', 'Deux tours. Il en reste cinq.', 'Trois tours. Il en reste quatre.', 'Quatre tours. Il en reste trois.', 'Cinq tours. Il en reste deux.', 'Six tours. Encore un.', 'Sept tours. Le tawaf est terminé. Appuyez sur la flèche verte.'];
const TRAJETS = ['On recommence à zéro.', 'Un trajet. Vous êtes à Marwa. Il en reste six.', 'Deux trajets. Vous êtes à Safa. Il en reste cinq.', 'Trois trajets. Vous êtes à Marwa. Il en reste quatre.', 'Quatre trajets. Vous êtes à Safa. Il en reste trois.', 'Cinq trajets. Vous êtes à Marwa. Il en reste deux.', 'Six trajets. Vous êtes à Safa. Encore un.', 'Sept trajets. Vous êtes à Marwa. Le sa’i est terminé. Appuyez sur la flèche verte.'];

const NIVEAUX = { fort: 'Indispensable', bien: 'Recommandé', non: 'À éviter', info: 'À savoir' };
const SOURCES = {
  iqa: ['Description de la Omra, d’après Ibn ‘Outhaymin et Al-Albani (IslamQA 31819)', 'https://islamqa.info/fr/answers/31819'],
  hisn: ['Hisn al-Muslim, la Citadelle du musulman (textes arabes)', 'https://www.hisnmuslim.com'],
  ifta: ['Piliers et obligations de la Omra selon les écoles, Dar al-Ifta d’Égypte, fatwa 8209', 'https://www.dar-alifta.org/ar/fatwa/details/20047/'],
  fiqh4: ['Le fiqh selon les quatre écoles, Al-Jaziri', 'https://shamela.ws/book/9849/614'],
  idt: ['Pas rapides et épaule découverte, Dar al-Ifta d’Égypte', 'https://www.dar-alifta.org/ar/fatwa/details/18694/'],
  web: ['Interdits de l’ihram, Islamweb', 'https://www.islamweb.net/en/article/147900/prohibitions-of-ihraam'],
  web2: ['Voyageurs en avion et ihram à Djeddah, IslamOnline', 'https://fiqh.islamonline.net/en/miqat-for-pilgrims-traveling-by-air/'],
  iqi: ['Ce qu’on évite en ihram, IslamQA 11356', 'https://islamqa.info/en/answers/11356'],
  jo: ['Interdits de l’ihram, Dar al-Ifta de Jordanie', 'https://www.aliftaa.jo/article-en/5838/The-Prohibition-of-Ihram'],
  fidya: ['Les compensations, IslamQA 49027', 'https://islamqa.info/en/answers/49027'],
  avion: ['L’ihram en avion, IslamQA 4635', 'https://islamqa.info/en/answers/4635'],
  talb: ['La talbiya et ses règles, Dar al-Ifta d’Égypte', 'https://www.dar-alifta.org/ar/fatwa/details/20609/'],
  purete: ['Ablutions et tawaf, IslamQA 224464', 'https://islamqa.info/en/answers/224464'],
  regles: ['Règles et Omra, IslamQA 49992', 'https://islamqa.info/en/answers/49992'],
  err: ['Erreurs fréquentes, Islamweb', 'https://islamweb.net/en/article/199435/common-errors-in-hajj-and-umrah'],
  rak: ['Les deux rak’at du tawaf, IslamQA 457850', 'https://islamqa.info/en/answers/457850'],
  rakh: ['Les deux rak’at chez les hanafites, AskImam', 'https://islamqa.org/hanafi/askimam/126142/passing-miqat-without-ihram-2-rakat-tawaf-in-home/'],
  zam: ['Zamzam après le tawaf, Mathabah', 'https://islamqa.org/hanafi/mathabah/177824/'],
  chaf: ['Ablutions pendant les rites, SeekersGuidance', 'https://seekersguidance.org/answers/shafii-fiqh/can-take-hanafi-opinion-wudu-making-hajj-shafii/'],
  chev: ['Quantité de cheveux à couper, IslamQA 82077', 'https://islamqa.info/ar/answers/82077'],
  doute: ['Doute sur le nombre de tours, IslamQA 171308', 'https://islamqa.info/en/answers/171308'],
  suite: ['Prière pendant le tawaf, IslamQA 219227', 'https://islamqa.info/en/answers/219227'],
  fauteuil: ['Tawaf et sa’i en fauteuil, IslamQA 245736', 'https://islamqa.info/en/answers/245736'],
};
