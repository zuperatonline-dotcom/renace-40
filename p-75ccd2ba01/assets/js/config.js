/* ════════════════════════════════════════════════════════════
   CONFIGURACIÓN — Renace 40+
   ------------------------------------------------------------
   Este es el ÚNICO archivo que necesitas tocar para:
     • Cambiar el plan (básico o premium)
     • Poner el número de WhatsApp para pasar al Premium
     • Poner los enlaces del grupo y del canal de WhatsApp
   Los videos, lecciones y comidas están en datos.js.
   ════════════════════════════════════════════════════════════ */

/* PLAN de esta copia de la app:
     "basico"  → las secciones premium se ven con candado
     "premium" → todo abierto
   Consejo: sube dos copias de la carpeta (una por plan) y
   entrega a cada compradora el enlace que le corresponde. */
const PLAN = "premium";

/* WhatsApp para pasar al Premium.
   Solo números, con código de país, sin "+" ni espacios.
   Ej.: "58412XXXXXXX". Déjalo vacío ("") si prefieres que la
   compradora escriba por el mismo chat donde compró: en ese
   caso el botón muestra un aviso en lugar de abrir WhatsApp. */
const WHATSAPP_PREMIUM = "";

/* Mensaje que se escribe solo al tocar «Quiero el Premium». */
const MENSAJE_PREMIUM = "Hola, quiero pasar al Premium de Renace 40+";

/* Comunidad: se invita UNA sola vez, al entrar por primera vez.
   Pega los enlaces "https://chat.whatsapp.com/..." (grupo) y
   "https://whatsapp.com/channel/..." (canal).
   Si los dos están vacíos, la invitación no aparece. */
const COMUNIDAD = {
  grupo: "",
  canal: "",
  titulo: "Únete a la comunidad",
  texto: "Avisos del plan, recordatorios y el apoyo de otras mujeres que van por el mismo camino."
};

/* Ventana de comida sugerida al empezar (se puede cambiar dentro
   de la app). Formato 24 h "HH:MM": hora de la primera comida. */
const PRIMERA_COMIDA_DEFECTO = "08:00";

/* Vasos de agua por día. */
const VASOS_META = 8;
