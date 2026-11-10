"use client";

const hello = () => {
  alert("Hello World!");
};

const goodbye = () => {
  alert("Goodbye World!");
};

const greetMe = () => {
  alert("Hello, Siva Sathvik Paturi! Welcome to Lab 4.");
};

export default function ClickEvent() {
  return (
    <div id="wd-click-event">
      <h2>Click Event</h2>
      <button
        type="button"
        onClick={hello}
        id="wd-onclick-hello"
        className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Click Hello
      </button>
      <button
        type="button"
        onClick={goodbye}
        id="wd-onclick-goodbye"
        className="ml-2 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Click Goodbye
      </button>
      <button
        type="button"
        onClick={greetMe}
        id="wd-onclick-greet-me"
        className="ml-2 rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Greet Me
      </button>
      <hr />
    </div>
  );
}