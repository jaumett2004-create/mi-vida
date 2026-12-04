// Pregunta del día: una pregunta corta para pensar un momento (y, si quieres, responderla en el diario).
export const QUESTIONS = [
  '¿Qué tienes pendiente que harías en menos de 10 minutos?',
  '¿A quién le alegraría hoy un mensaje tuyo?',
  '¿Qué harías hoy si no tuvieras miedo a equivocarte?',
  '¿Qué es lo único que, si lo haces hoy, hará que el día valga la pena?',
  '¿De qué te sientes orgulloso esta semana?',
  '¿Qué hábito te está quitando más de lo que te da?',
  '¿Con quién hace tiempo que no hablas y te gustaría?',
  '¿Qué aprendiste ayer?',
  '¿Qué puedes simplificar hoy?',
  '¿Qué le dirías a tu yo de hace un año?',
  '¿Qué te está costando más energía de la que merece?',
  '¿Por qué tres cosas estás agradecido hoy?',
  '¿Qué pequeño paso te acerca hoy a tu objetivo grande?',
  '¿Qué vas a dejar de hacer esta semana?',
  '¿Cuándo fue la última vez que hiciste algo por primera vez?',
  '¿Qué te gustaría que dijeran de ti dentro de 10 años?',
  '¿En qué estás gastando tiempo sin darte cuenta?',
  '¿Qué conversación difícil estás evitando?',
  '¿Qué te haría sentir orgulloso esta noche al acostarte?',
  '¿Qué harías hoy si solo tuvieras 4 horas de trabajo?',
  '¿Qué es lo más importante ahora mismo, y lo estás priorizando?',
  '¿Qué cosa buena te ha pasado hoy que podrías pasar por alto?',
  '¿Qué opinión tuya ha cambiado últimamente?',
  '¿A quién admiras y qué hace distinto a ti?',
  '¿Qué te relaja de verdad, y cuándo lo hiciste por última vez?',
  '¿Qué estás tolerando que ya no quieres tolerar?',
  '¿Qué meta has abandonado y merece otra oportunidad?',
  '¿Cómo puedes hacer hoy un 1 % mejor que ayer?',
  '¿Qué te dice tu cuerpo hoy?',
  '¿Qué promesa te hiciste y no has cumplido?',
  '¿Qué harías distinto si nadie te mirara?',
  '¿Qué parte de tu día disfrutas más, y cómo tener más de eso?',
  '¿Qué miedo pequeño puedes enfrentar hoy?',
  '¿Qué te gustaría aprender este mes?',
  '¿Qué problema llevas tiempo dándole vueltas sin escribirlo?',
  '¿Qué gasto podrías recortar sin echarlo de menos?',
  '¿Qué ha sido lo mejor de esta semana?',
  '¿A quién le debes un "gracias"?',
  '¿Qué harás mañana para empezar con buen pie?',
  '¿Qué es "suficiente" para ti hoy?',
];

export function questionOfDay(date) {
  let h = 0;
  for (const ch of String(date)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return QUESTIONS[h % QUESTIONS.length];
}
