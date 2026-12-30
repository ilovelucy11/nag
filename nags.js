// EVERYTHING THE APP YELLS AT YOU. Safe to edit!
// {task} becomes one of your unfinished tasks. {n} becomes how many times you've shown up today.
// Each level has 3 lists: calm (visits 1-2), annoyed (visits 3-4), furious (visit 5 and up).
// Rules: keep the quotes, keep the comma at the end of each line.

const NAGS = {
  sweet: [
    [
      "Hi babe. {task}?",
      "Quick thing first: {task}. You've got this.",
      "Hey you. {task} is waiting, no pressure. Okay, a little pressure.",
    ],
    [
      "Back so soon! {task} missed you.",
      "Visit number {n}. Shall we just do {task}?",
      "Future you would love it if {task} was done.",
    ],
    [
      "Okay sweetie, that's {n} times. {task}. Please.",
      "I believe in you, but I also believe in {task}.",
      "Deep breath. Phone down. {task}.",
    ],
  ],
  mom: [
    [
      "Excuse me. What about {task}?",
      "Oh, so {task} is just going to do itself?",
      "I'm not mad about {task}. I'm just asking.",
    ],
    [
      "We JUST talked about this. {task}.",
      "That's {n} times today. I'm counting. I'm always counting.",
      "Don't you scroll past me. {task}. Now.",
    ],
    [
      "{n} TIMES. {task} IS STILL THERE.",
      "I am not asking again. (I am.) {task}!",
      "Do I need to use your full name? {task}!!",
    ],
  ],
  unhinged: [
    [
      "AND WHERE DO WE THINK WE'RE GOING? {task}!",
      "Oh look who it is. Not doing {task}.",
      "The app opened. My eye twitched. {task}.",
    ],
    [
      "AGAIN?! {task} CAN HEAR YOU SCROLLING.",
      "Visit {n}. I've started a file on you.",
      "I will haunt this phone until {task} is DONE.",
    ],
    [
      "{n} TIMES!!! {n}!!! {task}!!! I'M SCREAMING IN GLITTER!!!",
      "PUT. IT. DOWN. {task}. GO. GO GO GO.",
      "I LIVE HERE NOW. WE BOTH DO. {task}!!!",
    ],
  ],
};

// Shown one after another while you wait out the override timer.
const WAIT_NAGS = [
  "You could be starting {task} right now.",
  "Still here? Bold.",
  "{task} takes less time than this argument.",
  "The video will still be there. So will {task}.",
  "I can do this all day. I'm an app.",
  "It's not too late to pick {task}.",
];

const TOO_EARLY = [
  "You said {est} minutes. It's been {took}. Try again.",
  "{took} out of {est} minutes? Be serious.",
  "Nice try. {est} minutes, you said. I wrote it down.",
];

const PROUD = [
  "Ugh, proud of you.",
  "LOOK AT YOU. Functional AND gorgeous.",
  "Okay overachiever, go have your little treat.",
];

const GAVE_UP = [
  "Giving up on {task}? Noted. In glitter pen.",
  "{task} will remember this.",
];
