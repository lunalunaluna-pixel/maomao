
const gameFull = document.createElement('button');
gameFull.id = 'gameFull';
gameFull.className = 'icon fullToggle';
gameFull.onclick = toggleFull;

$('pause').before(gameFull);
updateFull();
