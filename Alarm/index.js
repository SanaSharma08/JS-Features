let played = false;
function alarm(hours, minutes, seconds) {
  let date = new Date();
  let hour = date.getHours();
  let min = date.getMinutes();
  let sec = date.getSeconds();
  if (hour == hours && min == minutes && sec == seconds && !played) {
    document.querySelector(".audio").play();
    played = true; // so that alarm only runs once
  }
}
setInterval(() => {
  let date = new Date();
  let time =
    date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds();
  document.querySelector(".container").textContent = time;
}, 1000);

//setting alarm
document.getElementById("startBtn").addEventListener("click", () => {
  let h = prompt("Enter Hours: ");
  let m = prompt("Enter Minutes: ");
  let s = prompt("Enter Seconds: ");
  // Now browser allows audio to be played in future
  setInterval(() => {
    //calls alarm everysecon & checks for condition matching
    alarm(h, m, s); // ⏰ set your time here
  }, 1000);

  document.getElementById("startBtn").disabled = true;
  document.getElementById("startBtn").textContent = "Alarm Active...";
});

//pausing alarm
document.getElementById("endBtn").addEventListener("click", () => {
  document.querySelector(".audio").pause();
});
