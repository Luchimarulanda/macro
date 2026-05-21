const RECOMMENDATIONS = [
  { id: 1, title: 'Postura correcta', description: 'Mantén la espalda recta, hombros relajados y mirada al frente.' },
  { id: 2, title: 'Paso natural', description: 'Camina con pasos cómodos y naturales, aterrizando con el talón.' },
  { id: 3, title: 'Movimiento de brazos', description: 'Balancea los brazos de manera coordinada con tus piernas.' },
  { id: 4, title: 'Calzado adecuado', description: 'Usa zapatos con buen soporte y amortiguación para evitar lesiones.' },
  { id: 5, title: 'Ritmo constante', description: 'Mantén un ritmo regular. Puedes usar música para mantener la cadencia.' },
  { id: 6, title: 'Calentamiento y estiramiento', description: 'Inicia despacio y estira al finalizar para prevenir lesiones musculares.' },
  { id: 7, title: 'Hidratación', description: 'Bebe agua antes, durante y después de caminar, especialmente en climas cálidos.' },
  { id: 8, title: 'Superficie', description: 'Prefiere superficies planas y firmes. Camina en parques o aceras seguras.' },
  { id: 9, title: 'Consistencia', description: 'La constancia es clave. Intenta caminar todos los días, aunque sea 20 minutos.' },
  { id: 10, title: 'Salud', description: 'Consulta a tu médico si tienes condiciones de salud antes de iniciar cualquier rutina.' },
];

const getRecommendations = (req, res) => {
  res.json(RECOMMENDATIONS);
};

module.exports = { getRecommendations };
