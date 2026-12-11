/* ════════════════════════════════════════════════════════════
   DATOS — Renace 40+  (todo lo que se puede editar sin tocar
   la lógica de la app)
   ------------------------------------------------------------
   • VIDEOS: cada video vive en YouTube. Para cambiar uno,
     reemplaza solo su "yt" (el código que va después de
     "watch?v=" en el enlace de YouTube).
   • RUTINAS: usan los videos por su clave (ej. "puente").
   • SEMANAS, LECCIONES, COMIDAS, DESCARGAS y RETO: textos
     editables. Usa comillas normales y no borres las comas.
   ════════════════════════════════════════════════════════════ */

const DATOS = {

  marca: {
    nombre: "Renace 40+",
    lema: "12 semanas para sentirte fuerte, liviana y en paz con tu cuerpo"
  },

  /* ───────────────────────────────────────────────────────────
     VIDEOS (técnica básica, en YouTube)
     clave: { yt: "código", titulo: "nombre", nota: "cómo hacerlo suave" }
     ─────────────────────────────────────────────────────────── */
  videos: {
    calentamiento:  { yt: "kIVn3Fr0gXA", titulo: "Calentamiento",          nota: "Siempre antes de empezar. Muévete a tu ritmo." },
    estiramiento:   { yt: "vcvCUZmoyTc", titulo: "Estiramiento",           nota: "Siempre al terminar. Respira lento, sin rebotes." },
    pared:          { yt: "4ftAJKeNRJo", titulo: "Sentadilla en la pared", nota: "Espalda apoyada, rodillas sin pasar la punta de los pies. Baja solo hasta donde estés cómoda." },
    puente:         { yt: "Cud3Nic7IJI", titulo: "Puente de cadera",       nota: "Aprieta glúteos al subir y baja despacio. No arquees la zona lumbar." },
    superman:       { yt: "g_W307MVwNA", titulo: "Superman",               nota: "Levanta poco: brazos y piernas a pocos centímetros del piso. Cuello largo." },
    crunch:         { yt: "9EvT3dfvh9A", titulo: "Crunch",                 nota: "Sube solo los hombros. Manos sin jalar el cuello." },
    crunchReverso:  { yt: "5GJNMT3OMe4", titulo: "Crunch reverso",         nota: "Rodillas dobladas, movimiento corto y controlado." },
    planchas:       { yt: "bEnaMILQnb8", titulo: "Planchas",               nota: "Empieza con las rodillas apoyadas o con las manos en una mesa o pared." },
    planchaIso:     { yt: "dYILdRpt3-c", titulo: "Planchas isométricas",   nota: "Sostén con antebrazos y rodillas apoyadas si lo necesitas. Respira." },
    downDog:        { yt: "f3iGMP8-NJQ", titulo: "Down dog",               nota: "Rodillas un poco dobladas está bien. Estira la espalda, no fuerces los talones." }
  },

  /* ───────────────────────────────────────────────────────────
     RUTINAS SUAVES
     Cada rutina = calentamiento + ejercicios + estiramiento.
     "medida" es lo que haces de cada ejercicio por ronda.
     El número de rondas lo marca cada semana (más abajo).
     ─────────────────────────────────────────────────────────── */
  rutinas: {
    A: {
      nombre: "Rutina suave A",
      enfoque: "Piernas y glúteos",
      icono: "🦵",
      calentar: "calentamiento",
      ejercicios: [
        { v: "pared",    medida: "20–30 segundos" },
        { v: "puente",   medida: "10–12 repeticiones" },
        { v: "superman", medida: "8–10 repeticiones" },
        { v: "crunch",   medida: "8–10 repeticiones" }
      ],
      estirar: "estiramiento"
    },
    B: {
      nombre: "Rutina suave B",
      enfoque: "Centro y espalda",
      icono: "🌿",
      calentar: "calentamiento",
      ejercicios: [
        { v: "downDog",       medida: "20–30 segundos" },
        { v: "crunchReverso", medida: "8–10 repeticiones" },
        { v: "superman",      medida: "8–10 repeticiones" },
        { v: "puente",        medida: "10–12 repeticiones" }
      ],
      estirar: "estiramiento"
    },
    C: {
      nombre: "Rutina suave C",
      enfoque: "Fuerza de cuerpo completo",
      icono: "💪",
      calentar: "calentamiento",
      ejercicios: [
        { v: "planchas",   medida: "6–10 repeticiones (con apoyo)" },
        { v: "planchaIso", medida: "15–25 segundos" },
        { v: "pared",      medida: "20–30 segundos" },
        { v: "crunch",     medida: "8–10 repeticiones" }
      ],
      estirar: "estiramiento"
    },
    E: {
      nombre: "Estiramiento suave",
      enfoque: "Movilidad para los días entre rutinas",
      icono: "🧘",
      calentar: null,
      ejercicios: [
        { v: "downDog", medida: "3 veces de 20 segundos" }
      ],
      estirar: "estiramiento"
    }
  },

  /* Qué toca cada día de la semana del plan (día 1 = el día que
     empezaste, día 7 = el último de esa semana).
     "D" = descanso activo (solo caminata y respirar). */
  semanaTipo: ["A", "E", "B", "E", "C", "E", "D"],

  /* Descanso pausado entre ejercicios y entre rondas */
  descanso: "Descansa 30–45 segundos entre ejercicios y 1 minuto entre rondas.",

  /* ───────────────────────────────────────────────────────────
     LAS 12 SEMANAS
       ayuno: horas de ayuno de la semana
       opcional16: true → puedes hacer 16 h hasta 2 días por semana
       rondas: veces que repites los ejercicios de la rutina
       minutos: duración aproximada de cada rutina
       leccion: número de la lección de esa semana
     ─────────────────────────────────────────────────────────── */
  semanas: [
    { n: 1,  titulo: "Empezar suave",            ayuno: 12, rondas: 1, minutos: "10–12", leccion: 1,
      objetivo: "Crear el hábito: 12 horas de ayuno nocturno (incluye las horas de sueño), tus 3 rutinas cortas y 15 minutos de caminata." },
    { n: 2,  titulo: "Ayunar sin pasar hambre",  ayuno: 12, rondas: 1, minutos: "10–12", leccion: 2,
      objetivo: "Afinar la cena para llegar cómoda a las 12 horas. Aprender la técnica de cada ejercicio sin apuro." },
    { n: 3,  titulo: "Lo que sí puedes tomar",   ayuno: 13, rondas: 2, minutos: "14–16", leccion: 3,
      objetivo: "Subir a 13 horas de ayuno con agua, café o té sin azúcar. Dos rondas por rutina." },
    { n: 4,  titulo: "Proteína en cada comida",  ayuno: 13, rondas: 2, minutos: "14–16", leccion: 4,
      objetivo: "Una porción de proteína del tamaño de tu palma en cada comida. Mantener 13 horas." },
    { n: 5,  titulo: "Fuerza primero",           ayuno: 14, rondas: 2, minutos: "15–17", leccion: 5,
      objetivo: "Llegar a 14 horas de ayuno. Cuidar la técnica: las últimas repeticiones cuestan, pero puedes hablar." },
    { n: 6,  titulo: "Dormir mejor",             ayuno: 14, rondas: 2, minutos: "15–17", leccion: 6,
      objetivo: "Cenar temprano, horario de sueño parecido todos los días y caminata con luz de la mañana." },
    { n: 7,  titulo: "Barriga tranquila",        ayuno: 14, rondas: 3, minutos: "18–20", leccion: 7,
      objetivo: "Romper el ayuno despacio y sin hinchazón. Tres rondas por rutina (o dos si vas justa)." },
    { n: 8,  titulo: "Antojos bajo control",     ayuno: 14, rondas: 3, minutos: "18–20", leccion: 8,
      objetivo: "Practicar la pausa de 10 minutos ante un antojo y tener a mano opciones que te llenen." },
    { n: 9,  titulo: "Romper bien el ayuno",     ayuno: 14, opcional16: true, rondas: 3, minutos: "18–20", leccion: 9,
      objetivo: "Primera comida completa. Si te sientes bien, prueba 16 horas hasta 2 días no seguidos. Es opcional." },
    { n: 10, titulo: "Cuando la balanza no baja", ayuno: 14, opcional16: true, rondas: 3, minutos: "18–20", leccion: 10,
      objetivo: "Mirar la tendencia y no solo el número de hoy. Medir también la cintura y cómo te sientes." },
    { n: 11, titulo: "Mantener lo logrado",      ayuno: 14, opcional16: true, rondas: 3, minutos: "18–20", leccion: 11,
      objetivo: "Elegir los tres hábitos que te quedas para el resto del año y preparar un plan para los días difíciles." },
    { n: 12, titulo: "Tu plan para seguir",      ayuno: 14, opcional16: true, rondas: 3, minutos: "18–20", leccion: 12,
      objetivo: "Cerrar el plan, celebrar lo que lograste y armar tu rutina propia para seguir." }
  ],

  /* ───────────────────────────────────────────────────────────
     LECCIONES (una por semana). Cada párrafo es un elemento.
     Las líneas que empiezan con "• " se muestran como lista.
     ─────────────────────────────────────────────────────────── */
  lecciones: [
    { n: 1, titulo: "Qué cambia en tu cuerpo después de los 40", minutos: 2, texto: [
      "Entre los 40 y los 55 años, la mayoría de las mujeres pasa por la perimenopausia: los ovarios producen estrógeno de forma más irregular hasta que, un año después de la última regla, llega la menopausia. Es una etapa normal, no una enfermedad.",
      "Algunos cambios frecuentes:",
      "• El músculo se pierde con más facilidad si no se usa, y con menos músculo el cuerpo gasta un poco menos en reposo.",
      "• La grasa tiende a acumularse más en el abdomen.",
      "• El sueño se vuelve más ligero y pueden aparecer sofocos o sudores nocturnos.",
      "• El ánimo, la energía y el apetito cambian de un día a otro.",
      "• Los huesos pierden densidad más rápido, sobre todo en los primeros años después de la menopausia.",
      "Nada de esto es culpa tuya ni significa que ya no puedas sentirte bien. Significa que lo que funcionaba a los 25 quizá ya no alcanza, y que conviene cambiar el enfoque: suficiente proteína, músculos que trabajan, mejor descanso y horas de pausa para la digestión.",
      "Eso es lo que vas a practicar en estas 12 semanas, poco a poco. No buscamos perfección, buscamos constancia.",
      "Si algo te preocupa (reglas muy abundantes, sangrado después de la menopausia, sofocos que no te dejan vivir), consúltalo con tu médico. Hay opciones y mereces atención."
    ]},
    { n: 2, titulo: "Ayuno suave: cómo empezar sin pasar hambre", minutos: 2, texto: [
      "El ayuno de este plan es sencillo: dejar pasar 12 horas entre la cena y la primera comida del día siguiente. Si cenas a las 8 de la noche y desayunas a las 8 de la mañana, ya lo hiciste. Unas 7 u 8 de esas horas las pasas durmiendo.",
      "Para que no sea una lucha:",
      "• Cena completa: proteína, verduras y una porción de carbohidrato. Una cena pobre es la causa más común de hambre a medianoche.",
      "• Cierra la cocina con un ritual: lavarte los dientes o una infusión sin azúcar.",
      "• Si te da hambre de verdad (no antojo), come algo. El ayuno se ajusta a ti, no al revés.",
      "• Sube las horas despacio. Por eso el plan va de 12 a 13 y luego a 14, con semanas para acostumbrarte.",
      "El hambre suele llegar en olas de 15 a 20 minutos que pasan solas. Un vaso de agua o un café ayuda a esperarla.",
      "El ayuno no es para comer menos de lo que necesitas: en tu ventana de comida, come bien. Si sientes mareo fuerte, debilidad o mal humor todos los días, vuelve a 12 horas y coméntalo con tu médico.",
      "Esta semana: usa el temporizador y celebra cada ayuno completo."
    ]},
    { n: 3, titulo: "Qué tomar durante el ayuno", minutos: 2, texto: [
      "Durante las horas de ayuno puedes tomar líquidos sin calorías:",
      "• Agua, la que quieras. Con rodajas de limón si te ayuda.",
      "• Café negro. Si al principio lo necesitas con un chorrito de leche, tómalo así: es mejor eso que abandonar.",
      "• Té o infusiones sin azúcar: manzanilla, toronjil, hierbabuena, jengibre, canela.",
      "Lo que conviene dejar para tu ventana de comida: jugos (aunque sean naturales), refrescos, café con azúcar o papelón, leche en cantidad, batidos y caramelos. Todo eso es comida.",
      "¿Y los edulcorantes? Un poco no le hace daño a la mayoría, pero a algunas personas les despierta más hambre. Observa cómo te sientes tú.",
      "Un cuidado: el café en ayunas puede caer pesado o subir la ansiedad. Si te pasa, tómalo después de tu primera comida.",
      "Hidratarte bien también ayuda con el cansancio, el dolor de cabeza y la sensación de hambre. Por eso la app te propone 8 vasos al día. No hace falta tomarlos de golpe: uno al levantarte, otro a media mañana, y así durante el día."
    ]},
    { n: 4, titulo: "Proteína en cada comida para no perder músculo", minutos: 2, texto: [
      "Después de los 40 el músculo se pierde más rápido, y el músculo es lo que te mantiene fuerte, estable y con buen metabolismo. Para cuidarlo necesitas dos cosas: moverte con fuerza y comer suficiente proteína.",
      "Una medida fácil, sin balanza: en cada comida, una porción de proteína del tamaño de la palma de tu mano, o un poco más.",
      "Opciones accesibles:",
      "• 2 o 3 huevos.",
      "• Pollo (muslo o pechuga).",
      "• Sardina o atún en lata.",
      "• Caraotas, lentejas o arvejas, mejor acompañadas de arroz o arepa.",
      "• Queso blanco, requesón o yogur natural.",
      "• Carne molida o hígado de vez en cuando.",
      "Cuando ayunas, comes menos veces al día. Por eso cada comida tiene que traer su proteína: si rompes el ayuno solo con café y una galleta, el cuerpo se queda corto.",
      "Un truco: arma el plato empezando por la proteína, luego las verduras y al final el carbohidrato.",
      "Si tienes alguna enfermedad de los riñones o una dieta indicada por tu médico, pregúntale cuánta proteína te conviene."
    ]},
    { n: 5, titulo: "Por qué la fuerza importa más que el cardio", minutos: 2, texto: [
      "Caminar es excelente y lo vas a seguir haciendo. Pero a partir de los 40, si solo haces cardio, el cuerpo igual pierde músculo y hueso. Lo que le da la señal de conservarlos es la fuerza: empujar, sostener, levantar tu propio peso.",
      "Lo que la fuerza te da en esta etapa:",
      "• Ayuda a conservar músculo, que gasta energía incluso en reposo.",
      "• Estimula los huesos, algo clave cuando baja el estrógeno.",
      "• Mejora el equilibrio y reduce el riesgo de caídas.",
      "• Hace más fácil lo de todos los días: subir escaleras, cargar bolsas, levantarte del piso.",
      "• Muchas mujeres notan mejor ánimo y mejor sueño.",
      "No necesitas pesas ni gimnasio. Las rutinas del plan usan tu cuerpo: sentadilla en la pared, puente de cadera, planchas con apoyo. Lo que cuenta es la técnica y la constancia, no terminar agotada.",
      "La intensidad correcta: las últimas repeticiones cuestan, pero puedes hablar. Si sientes un dolor punzante en una articulación, para y haz una versión más fácil.",
      "Esta semana: haz tus 3 rutinas aunque sea con una sola ronda. Lo que suma es repetir semana tras semana."
    ]},
    { n: 6, titulo: "Sueño y sofocos", minutos: 2, texto: [
      "Dormir mal es una de las quejas más comunes en esta etapa. Y cuando duermes poco, al día siguiente hay más hambre, más antojos de dulce y menos ganas de moverte. Cuidar el sueño también es parte del plan.",
      "Lo que suele ayudar:",
      "• Horario parecido todos los días, también el fin de semana.",
      "• Cuarto fresco, oscuro y ventilado. Ropa de cama ligera y un vaso de agua cerca por si hay sudores nocturnos.",
      "• Cenar 2 o 3 horas antes de acostarte. Tu ventana de comida ya te ayuda con esto.",
      "• Café solo en la mañana.",
      "• Menos alcohol: suele empeorar los sofocos y el sueño.",
      "• Pantallas fuera 30 minutos antes. Mejor una ducha tibia o respirar lento: inhala en 4 tiempos y exhala en 6, durante unos minutos.",
      "• La caminata de 15 minutos, si puedes, con luz de la mañana.",
      "Algunas mujeres notan que las comidas picantes, muy calientes o muy pesadas disparan los sofocos. Obsérvate y anota qué te pasa a ti.",
      "Si los sofocos o el insomnio te quitan calidad de vida, habla con tu médico o ginecólogo. Existen tratamientos para muchas mujeres y no tienes que aguantar en silencio."
    ]},
    { n: 7, titulo: "Hinchazón al romper el ayuno", minutos: 2, texto: [
      "Es común sentir la barriga inflamada después de la primera comida, sobre todo al principio. Casi siempre mejora con pequeños cambios.",
      "Causas frecuentes:",
      "• Comer muy rápido después de horas sin comer.",
      "• Mucha fibra cruda de golpe, granos poco cocidos o bebidas con gas.",
      "• Comidas muy grandes para «compensar».",
      "• Poco líquido durante el día.",
      "Qué probar:",
      "• Come sentada, despacio, masticando bien. Suelta el cubierto entre bocados.",
      "• Empieza con algo suave: huevos, pollo, auyama o plátano cocido.",
      "• Deja las caraotas y las lentejas en remojo la noche anterior, bota esa agua y cocínalas bien. Si te caen pesadas, empieza con porciones pequeñas.",
      "• Si eres sensible, mejor verduras cocidas que crudas.",
      "• Una infusión de manzanilla, hinojo o jengibre después de comer.",
      "• Una caminata de 10 minutos después de comer.",
      "La hinchazón de vez en cuando es normal. Pero si hay dolor fuerte, cambios en tus evacuaciones que duran semanas, sangre, vómitos o bajas de peso sin buscarlo, consulta a tu médico."
    ]},
    { n: 8, titulo: "Antojos y ansiedad", minutos: 2, texto: [
      "Los antojos no son falta de voluntad. En esta etapa influyen las hormonas, el sueño, el estrés y, muchas veces, haber comido poco antes.",
      "Primero, revisa lo básico:",
      "• ¿Tu comida anterior tuvo proteína? Es lo que más llena.",
      "• ¿Dormiste bien? Con poco sueño el cuerpo pide azúcar.",
      "• ¿Tomaste agua? A veces la sed se siente como hambre.",
      "Cuando llegue el antojo, prueba la pausa de 10 minutos: un vaso de agua o una infusión, una vuelta caminando, respirar lento. Si después sigues con ganas, come una porción pequeña, sentada y disfrutándola. Sin culpa. Un pedacito de chocolate no deshace semanas de trabajo; lo que pesa es la culpa que lleva a comerse todo el paquete.",
      "Ideas que ayudan:",
      "• No tener en casa grandes cantidades de lo que te cuesta controlar.",
      "• Tener a mano opciones que te gusten y te llenen: fruta, yogur natural, huevos sancochados, un puñito de maní.",
      "• Notar el patrón: ¿a qué hora y con qué emoción aparece el antojo?",
      "Si sientes que comes sin control con frecuencia, o que la comida te causa mucha angustia, busca apoyo de un profesional de la salud. Pedir ayuda también es cuidarte."
    ]},
    { n: 9, titulo: "Cómo romper el ayuno", minutos: 2, texto: [
      "La primera comida después del ayuno marca cómo te sentirás el resto del día. No tiene que ser especial, solo completa.",
      "La fórmula: proteína + verduras o fruta + una porción de carbohidrato + un poco de grasa buena.",
      "Ejemplos:",
      "• Perico (huevos con tomate y cebolla), media arepa y aguacate.",
      "• Sardinas con ensalada y una porción de plátano sancochado.",
      "• Yogur natural con una fruta y un puñito de avena.",
      "Evita romper el ayuno solo con café y pan dulce, jugos o galletas: el azúcar en sangre sube rápido y al rato vuelve el hambre más fuerte.",
      "Desde esta semana hay una opción: si te sientes bien con 14 horas, puedes probar 16 horas hasta dos días por semana, no seguidos. Es opcional. Antes, pregúntate:",
      "• ¿Duermo bien y tengo energía?",
      "• ¿Mis comidas tienen suficiente proteína?",
      "• ¿Llego a las 14 horas sin sufrir?",
      "Si alguna respuesta es no, quédate en 14 horas: es un excelente lugar para estar. Y si al probar 16 sientes mareo, dolor de cabeza fuerte o mucha irritabilidad, vuelve a 14. Más horas no siempre es mejor; lo mejor es lo que puedes mantener."
    ]},
    { n: 10, titulo: "Cuando la balanza no baja", minutos: 2, texto: [
      "Es normal que el peso suba y baje de un día a otro: el agua, la sal, la regla, el estreñimiento o el entrenamiento lo mueven 1 o 2 kilos sin que cambie tu grasa. Por eso la app te muestra la tendencia de 7, 15 y 30 días y no solo el número de hoy.",
      "Si llevas varias semanas sin cambios, revisa con calma:",
      "• ¿Las porciones crecieron sin darte cuenta? Vuelve al plato: la mitad, verduras.",
      "• ¿Picas entre comidas o tomas bebidas con azúcar? También suman.",
      "• ¿Los fines de semana son muy distintos al resto?",
      "• ¿Duermes poco o estás con mucho estrés?",
      "• ¿Comes suficiente proteína y haces tus rutinas de fuerza?",
      "Mira también otras señales: cómo te queda la ropa, la medida de tu cintura con una cinta métrica, cómo subes escaleras, tu energía. Si ganas músculo y pierdes grasa a la vez, la balanza puede quedarse quieta mientras tu cuerpo cambia.",
      "Si en dos o tres meses nada cambia, o subes de peso sin explicación, conviene un chequeo médico: la tiroides, algunos medicamentos y otras condiciones influyen y se pueden tratar.",
      "Tú vales mucho más que un número. Pésate como máximo una vez al día, a la misma hora."
    ]},
    { n: 11, titulo: "Mantener lo logrado", minutos: 2, texto: [
      "Llegar hasta aquí ya es un logro: llevas casi tres meses construyendo hábitos. Ahora la pregunta es cómo sostenerlos cuando el plan termine.",
      "Lo que más ayuda:",
      "• Quedarte con lo que te funcionó. Si 13 horas de ayuno te resultan cómodas, esa es tu medida.",
      "• Fuerza 2 o 3 veces por semana, siempre. Es lo que más protege tu músculo y tus huesos con los años.",
      "• Moverte todos los días: caminar, bailar, subir escaleras.",
      "• Un plan para los días difíciles (viajes, fiestas, semanas de mucho trabajo): ese día haces lo mínimo (agua, caminar, una comida con proteína) y al siguiente vuelves a tu rutina.",
      "• La regla del 80/20: si la mayor parte del tiempo comes bien, hay espacio para disfrutar sin culpa.",
      "• Pesarte o medirte cada semana o cada 15 días, para notar a tiempo si algo cambia.",
      "Si en algún momento te sales del camino, no necesitas empezar de cero ni esperar al lunes. Vuelve en la siguiente comida.",
      "Esta semana, piensa: ¿qué tres hábitos de este plan quieres conservar el resto del año? Escríbelos y pégalos donde los veas."
    ]},
    { n: 12, titulo: "Tu plan para seguir", minutos: 2, texto: [
      "Terminaste las 12 semanas. Más allá de lo que diga la balanza, mira todo lo que ahora sabes hacer: ayunar sin sufrir, armar un plato completo, entrenar en casa y escuchar a tu cuerpo.",
      "Para seguir, arma tu propio plan con esta guía:",
      "• Ayuno: entre 12 y 14 horas como base. Las 16 horas, solo si te sientan bien y no más de dos o tres días por semana.",
      "• Fuerza: repite las rutinas A, B y C. Cuando te resulten fáciles, suma una ronda o unos segundos más.",
      "• Caminata: mantenla todos los días y, si puedes, súbela a 20 o 30 minutos.",
      "• Plato: la mitad verduras, un cuarto proteína, un cuarto carbohidrato. Proteína en cada comida.",
      "• Descanso: duerme con horario y cuida tu estrés.",
      "• Revisión: una vez al mes, mira tu progreso en la app y ajusta.",
      "Puedes repetir el plan desde la semana 1 cuando quieras: en Progreso puedes cambiar tu fecha de inicio.",
      "No olvides tus chequeos médicos de rutina según tu edad: tensión, glicemia, colesterol, densidad de los huesos y control ginecológico.",
      "Gracias por darte este tiempo. Lo que hiciste por ti en estas semanas es tuyo y se queda contigo."
    ]}
  ],

  /* ───────────────────────────────────────────────────────────
     COMIDAS
     ─────────────────────────────────────────────────────────── */
  comidas: {
    plato: [
      { parte: "½ del plato", que: "Verduras", ej: "Ensalada, auyama, vainitas, berenjena, calabacín, repollo, tomate, pepino." },
      { parte: "¼ del plato", que: "Proteína", ej: "Huevos, pollo, sardina, atún, carne, queso blanco, caraotas o lentejas." },
      { parte: "¼ del plato", que: "Carbohidrato", ej: "Arepa pequeña, plátano, yuca, papa, arroz o avena, en porción." }
    ],
    platoNota: "Suma un poco de grasa buena (aguacate, un chorrito de aceite, unos maníes) y agua para acompañar.",

    compras: [
      { grupo: "Proteínas", items: ["Huevos", "Pollo (muslo, pechuga o hígado)", "Sardina en lata", "Atún en lata", "Carne molida", "Queso blanco o requesón", "Yogur natural sin azúcar", "Caraotas", "Lentejas", "Arvejas o frijoles"] },
      { grupo: "Verduras", items: ["Auyama", "Tomate", "Cebolla", "Pimentón y ají dulce", "Zanahoria", "Repollo", "Pepino", "Lechuga", "Berenjena", "Calabacín", "Vainitas", "Chayota", "Espinaca"] },
      { grupo: "Carbohidratos (en porción)", items: ["Harina de maíz para arepas", "Plátano", "Yuca", "Ñame", "Papa", "Arroz", "Avena en hojuelas"] },
      { grupo: "Frutas", items: ["Cambur", "Lechosa", "Guayaba", "Mango", "Naranja o mandarina", "Piña", "Patilla", "Limón"] },
      { grupo: "Grasas buenas", items: ["Aguacate", "Aceite (poquito)", "Maní", "Ajonjolí"] },
      { grupo: "Para las horas de ayuno", items: ["Café", "Té", "Manzanilla", "Jengibre", "Canela en rama"] }
    ],

    ideas: [
      { tipo: "Desayuno", titulo: "Perico con media arepa", desc: "2 o 3 huevos revueltos con tomate y cebolla, media arepa asada y unas tajadas de aguacate." },
      { tipo: "Desayuno", titulo: "Arepa rellena ligera", desc: "Arepa pequeña con queso blanco y un huevo, acompañada de rodajas de tomate y pepino." },
      { tipo: "Desayuno", titulo: "Avena con cambur", desc: "Avena cocida con canela y medio cambur en rodajas. Acompaña con un yogur natural o un huevo para sumar proteína." },
      { tipo: "Desayuno", titulo: "Tortilla de espinaca", desc: "Tortilla de huevos con espinaca y un poco de queso, más una taza de lechosa." },
      { tipo: "Almuerzo", titulo: "Pollo guisado con vegetales", desc: "Pollo guisado con pimentón, zanahoria y ají dulce, un cuarto de plato de arroz y ensalada de repollo y zanahoria." },
      { tipo: "Almuerzo", titulo: "Caraotas completas", desc: "Caraotas bien cocidas, una porción de arroz, tajadas de plátano al horno o sancochado y ensalada. Suma un huevo si quieres más proteína." },
      { tipo: "Almuerzo", titulo: "Lentejas con auyama", desc: "Lentejas guisadas con auyama y zanahoria, ensalada fresca y media arepa." },
      { tipo: "Cena", titulo: "Sardinas guisadas", desc: "Sardinas guisadas con tomate, cebolla y pimentón, una porción de plátano sancochado y ensalada." },
      { tipo: "Cena", titulo: "Crema de auyama y pollo", desc: "Crema de auyama casera (sin crema de leche) y pechuga a la plancha o dos huevos." },
      { tipo: "Cena", titulo: "Atún con vegetales", desc: "Atún salteado con calabacín y berenjena, y una porción pequeña de yuca sancochada." }
    ]
  },

  /* ───────────────────────────────────────────────────────────
     DESCARGAS (PDF). premium: true → candado en el plan básico.
     ─────────────────────────────────────────────────────────── */
  descargas: [
    { titulo: "Menú de 1300 kcal",  archivo: "assets/pdf/dieta-1300kcal.pdf",   desc: "Plan de comidas listo para seguir.", premium: true },
    { titulo: "Menú de 1400 kcal",  archivo: "assets/pdf/dieta-1400kcal.pdf",   desc: "Plan de comidas listo para seguir.", premium: true },
    { titulo: "Menú de 1500 kcal",  archivo: "assets/pdf/dieta-1500kcal.pdf",   desc: "Plan de comidas listo para seguir.", premium: true },
    { titulo: "250 recetas",        archivo: "assets/pdf/bono-250-recetas.pdf", desc: "Desayunos, comidas, panes, postres y batidos.", premium: true }
  ],
  descargasNota: "Si no sabes cuál menú elegir, empieza por el de 1400 kcal y ajusta según tu hambre y tu energía. Si tienes alguna condición de salud, consulta antes con tu médico.",

  /* ───────────────────────────────────────────────────────────
     RETO 21 DÍAS · abdomen y glúteos suave (Premium)
     Tres fases de 7 días. El día 7 de cada fase es descanso activo.
     ─────────────────────────────────────────────────────────── */
  reto: {
    titulo: "Reto 21 días · abdomen y glúteos suave",
    intro: "Unos 10–15 minutos al día, en paralelo al plan. Si ese día ya hiciste tu rutina, puedes hacer el reto más tarde o al día siguiente.",
    fases: [
      { nombre: "Fase 1 · Activar", dias: [1, 6], rondas: 2, ejercicios: [
        { v: "puente", medida: "10 repeticiones" },
        { v: "pared",  medida: "20 segundos" },
        { v: "crunch", medida: "8 repeticiones" }
      ]},
      { nombre: "Fase 2 · Construir", dias: [8, 13], rondas: 3, ejercicios: [
        { v: "puente",        medida: "12 repeticiones" },
        { v: "pared",         medida: "25 segundos" },
        { v: "crunchReverso", medida: "8 repeticiones" },
        { v: "superman",      medida: "8 repeticiones" }
      ]},
      { nombre: "Fase 3 · Afirmar", dias: [15, 20], rondas: 3, ejercicios: [
        { v: "puente",        medida: "15 repeticiones" },
        { v: "pared",         medida: "30 segundos" },
        { v: "crunchReverso", medida: "10 repeticiones" },
        { v: "superman",      medida: "10 repeticiones" },
        { v: "planchaIso",    medida: "15–20 segundos" }
      ]}
    ],
    descansoActivo: { dias: [7, 14, 21], texto: "Descanso activo: caminata de 15 minutos y el video de estiramiento." }
  }
};
