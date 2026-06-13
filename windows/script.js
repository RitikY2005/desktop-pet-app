const startButton = document.getElementById("start-menu");
const menu = document.getElementById("menu");

startButton.addEventListener("click", () => {
    menu.classList.toggle("popup-menu--active");
});


// function updateTime() {
// 	const now = new Date();
// 	const timeElement = document.getElementById('time');
// 	const dateElement = document.getElementById('date');

// 	const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
// 	const date = now.toLocaleDateString();

// 	timeElement.textContent = time;
// 	dateElement.textContent = date;
// }

// updateTime();
// setInterval(updateTime, 1000);

// function updateTime() {
//     const now = new Date();
//     const timeElement = document.getElementById('time');
//     const dateElement = document.getElementById('date');

//     const hours = now.getHours();
//     const minutes = now.getMinutes();

//     const formattedHours = (hours % 12 || 12).toString(); // Преобразуем часы в 12-часовой формат
//     const formattedMinutes = (minutes < 10) ? `0${minutes}` : minutes.toString();

//     const time = `${formattedHours}:${formattedMinutes}`;
//     const date = now.toLocaleDateString();

//     timeElement.textContent = time;
//     dateElement.textContent = date;
// }

// updateTime();
// setInterval(updateTime, 1000);


function updateTime() {
    const now = new Date();
    const timeElement = document.getElementById('time');
    const dateElement = document.getElementById('date');

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const amPm = hours >= 12 ? 'PM' : 'AM';

    const formattedHours = ((hours % 12) || 12).toString(); // Преобразуем часы в 12-часовой формат

    const formattedMinutes = (minutes < 10) ? `0${minutes}` : minutes.toString();

    const time = `${formattedHours}:${formattedMinutes} ${amPm}`;
    const date = now.toLocaleDateString();

    timeElement.textContent = time;
    dateElement.textContent = date;
}

updateTime();
setInterval(updateTime, 1000);
