/**
 * Everything shown on Khai's Mac lives here: profile, projects, folders,
 * documents, notes and calendar events. Edit this file to change the content —
 * the UI reads from it and needs no other changes.
 */

export const profile = {
  name: 'Khai Efraim',
  firstName: 'Khai',
  role: 'IT Student',
  school: 'Senior year · High School',
  avatar: '/img/khai-pfp.jpg',
  photoBooth: '/img/photobooth-khai.jpg',
  bio: 'Hi, I’m Khai — a senior high school student in IT. I like building things that blink, beep and move: Arduino circuits, robot arms and little web apps. This Mac is my portfolio, so open a folder and look around.',
  skills: [
    'HTML · CSS · JavaScript',
    'React',
    'Python',
    'Arduino (C++)',
    'Electronics & sensors',
    'Robotics',
    'Networking basics',
  ],
  location: 'Planet Earth',
}

export const wallpapers = {
  lock: '/img/wallpaper-avengers.jpg',
  home: '/img/wallpaper-baymax.jpg',
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export type DocBlock =
  | { t: 'h2'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'code'; text: string }
  | { t: 'img'; src: string; caption?: string }
  | { t: 'meta'; items: [string, string][] }

export type DocExt = 'docx' | 'pdf' | 'txt' | 'ino' | 'pages'

export type FsNode =
  | {
      id: string
      name: string
      kind: 'folder'
      children: string[]
      tint?: 'blue' | 'purple' | 'green' | 'orange'
    }
  | {
      id: string
      name: string
      kind: 'doc'
      ext: DocExt
      title: string
      subtitle?: string
      cover?: string
      modified: string
      size: string
      blocks: DocBlock[]
    }
  | {
      id: string
      name: string
      kind: 'image'
      src: string
      modified: string
      size: string
    }

const nodes: FsNode[] = [
  /* ---------- folders ---------- */
  {
    id: 'projects',
    name: 'Projects',
    kind: 'folder',
    children: [
      'proj-ultrasonic',
      'proj-manipulator',
      'proj-humans-machines',
      'proj-this-mac',
      'arduino',
    ],
  },
  {
    id: 'school',
    name: 'School',
    kind: 'folder',
    tint: 'purple',
    children: ['doc-resume', 'doc-robotics-report', 'doc-ai-essay', 'doc-senior-goals'],
  },
  {
    id: 'arduino',
    name: 'Arduino Sketches',
    kind: 'folder',
    tint: 'green',
    children: ['ino-distance-alarm', 'ino-button-piano', 'img-breadboard'],
  },
  {
    id: 'pictures',
    name: 'Pictures',
    kind: 'folder',
    tint: 'orange',
    children: ['img-breadboard', 'img-robot-arm', 'img-robot-hand', 'img-me'],
  },

  /* ---------- projects ---------- */
  {
    id: 'proj-ultrasonic',
    name: 'Ultrasonic Distance Alarm.docx',
    kind: 'doc',
    ext: 'docx',
    title: 'Ultrasonic Distance Alarm',
    subtitle: 'Arduino · Electronics · C++',
    cover: '/img/project-arduino.jpg',
    modified: 'Nov 28, 2026',
    size: '2.1 MB',
    blocks: [
      {
        t: 'meta',
        items: [
          ['Board', 'Elegoo Mega 2560'],
          ['Parts', 'HC-SR04, buzzer, 4 buttons'],
          ['Language', 'Arduino C++'],
          ['Status', 'Working prototype'],
        ],
      },
      { t: 'h2', text: 'What it does' },
      {
        t: 'p',
        text: 'An ultrasonic sensor measures how far away an object is. When something comes closer than the set limit, the buzzer starts beeping — faster the closer it gets. Four push buttons on the breadboard change the alarm distance, mute the buzzer and reset the system.',
      },
      { t: 'h2', text: 'How I built it' },
      {
        t: 'ul',
        items: [
          'Wired the HC-SR04 trigger and echo pins to digital pins on the Mega.',
          'Used pull-down buttons on the breadboard as a simple control panel.',
          'Converted echo time to centimetres: distance = duration × 0.034 / 2.',
          'Mapped distance to beep interval so the sound feels like a car parking sensor.',
        ],
      },
      { t: 'h2', text: 'What I learned' },
      {
        t: 'p',
        text: 'Debouncing buttons, reading datasheets and keeping wiring tidy enough to debug. Next step: an LCD display that shows the live distance.',
      },
    ],
  },
  {
    id: 'proj-manipulator',
    name: 'Mobile Manipulator Study.docx',
    kind: 'doc',
    ext: 'docx',
    title: 'Mobile Manipulator Study',
    subtitle: 'Robotics · Teleoperation · Lab visit',
    cover: '/img/project-robot-arm.jpg',
    modified: 'Oct 12, 2026',
    size: '3.4 MB',
    blocks: [
      {
        t: 'meta',
        items: [
          ['Topic', 'Robot arms on mobile bases'],
          ['Type', 'Lab visit + research notes'],
          ['Focus', 'Haptics & remote control'],
        ],
      },
      { t: 'h2', text: 'Overview' },
      {
        t: 'p',
        text: 'During a university robotics lab visit I studied a 7-axis robot arm mounted on a four-wheel mobile base. An operator controls it remotely through a haptic master interface that sends force feedback back to the operator’s hand.',
      },
      { t: 'h2', text: 'Key ideas' },
      {
        t: 'ul',
        items: [
          'Operator space vs. remote environment — two sides of a teleoperation loop.',
          'Configuration space: every joint angle the arm can reach.',
          'Underactuated grippers that adapt their grip to an object’s shape.',
          'Why latency matters when a human is in the loop.',
        ],
      },
      { t: 'h2', text: 'Reflection' },
      {
        t: 'p',
        text: 'Seeing real hardware made the maths click. It pushed me to study kinematics and to plan a small 3-servo arm of my own.',
      },
    ],
  },
  {
    id: 'proj-humans-machines',
    name: 'Humans × Machines.pdf',
    kind: 'doc',
    ext: 'pdf',
    title: 'Humans × Machines',
    subtitle: 'Presentation · AI & Ethics',
    cover: '/img/project-robot-hand.jpg',
    modified: 'Sep 3, 2026',
    size: '1.2 MB',
    blocks: [
      { t: 'h2', text: 'The question' },
      {
        t: 'p',
        text: 'When machines can create, decide and help, where does the human part stay important? This presentation looks at AI and robotics through the classic image of two hands almost touching.',
      },
      { t: 'h2', text: 'Slides' },
      {
        t: 'ul',
        items: [
          'Tools that extend us — from calculators to prosthetic hands.',
          'Bias in data, and why “the computer said so” isn’t enough.',
          'Jobs that change instead of disappear.',
          'My take: build technology that keeps people in control.',
        ],
      },
    ],
  },
  {
    id: 'proj-this-mac',
    name: 'This Mac (Website).pages',
    kind: 'doc',
    ext: 'pages',
    title: 'This Mac — interactive portfolio',
    subtitle: 'React · TanStack Start · Netlify',
    modified: 'Dec 14, 2026',
    size: '640 KB',
    blocks: [
      {
        t: 'p',
        text: 'The site you’re using right now. It recreates a Mac/iPad with a lock screen, a home screen, windows that you can drag, and working apps — Mail and Messages actually deliver anonymous messages to me.',
      },
      { t: 'h2', text: 'Built with' },
      {
        t: 'ul',
        items: [
          'React + TanStack Start',
          'Liquid-glass styling with CSS backdrop filters',
          'Netlify Forms for anonymous messages',
          'Netlify Image CDN for fast wallpapers and photos',
        ],
      },
    ],
  },

  /* ---------- school docs ---------- */
  {
    id: 'doc-resume',
    name: 'Resume — Khai Efraim.docx',
    kind: 'doc',
    ext: 'docx',
    title: 'Khai Efraim',
    subtitle: 'IT Student · Senior Year',
    modified: 'Dec 1, 2026',
    size: '88 KB',
    blocks: [
      { t: 'h2', text: 'Profile' },
      {
        t: 'p',
        text: 'Curious, hands-on IT student who enjoys hardware and software equally. Comfortable learning new tools fast and explaining them to others.',
      },
      { t: 'h2', text: 'Education' },
      {
        t: 'ul',
        items: ['High School — Information Technology track (Senior Year, 2026–2027)'],
      },
      { t: 'h2', text: 'Projects' },
      {
        t: 'ul',
        items: [
          'Ultrasonic Distance Alarm — Arduino Mega, sensors, C++',
          'Mobile Manipulator Study — robotics lab research notes',
          'Humans × Machines — AI ethics presentation',
          'Interactive Mac portfolio website — React, Netlify',
        ],
      },
      { t: 'h2', text: 'Skills' },
      {
        t: 'ul',
        items: [
          'Web: HTML, CSS, JavaScript, React',
          'Programming: Python, Arduino C++',
          'Hardware: breadboarding, sensors, microcontrollers',
          'Tools: Git, VS Code, Office',
        ],
      },
    ],
  },
  {
    id: 'doc-robotics-report',
    name: 'Robotics Report.docx',
    kind: 'doc',
    ext: 'docx',
    title: 'Robotics Report',
    subtitle: 'Sensors, actuators and control loops',
    modified: 'Nov 9, 2026',
    size: '240 KB',
    blocks: [
      {
        t: 'p',
        text: 'Every robot does three things: it senses, it thinks, and it acts. This report explains each part using my own projects as examples.',
      },
      { t: 'h2', text: '1. Sensing' },
      {
        t: 'p',
        text: 'Ultrasonic sensors measure distance with sound; encoders measure how far a wheel turned; cameras give the richest data but need the most processing.',
      },
      { t: 'h2', text: '2. Thinking' },
      {
        t: 'p',
        text: 'A microcontroller runs a loop: read the inputs, decide, update the outputs — hundreds of times per second.',
      },
      { t: 'h2', text: '3. Acting' },
      {
        t: 'p',
        text: 'Motors, servos and buzzers turn decisions into movement and sound. Feedback closes the loop so the robot can correct itself.',
      },
    ],
  },
  {
    id: 'doc-ai-essay',
    name: 'AI Ethics Essay.pdf',
    kind: 'doc',
    ext: 'pdf',
    title: 'Should AI Have the Final Say?',
    subtitle: 'Essay · English & Technology',
    modified: 'Oct 2, 2026',
    size: '156 KB',
    blocks: [
      {
        t: 'p',
        text: 'Artificial intelligence is already recommending what we watch, what we buy and sometimes who gets hired. It is fast and tireless — but speed is not the same as wisdom.',
      },
      {
        t: 'p',
        text: 'In this essay I argue that AI should support human decisions, not replace them, especially when the result affects someone’s life. Transparency, accountability and a human able to say “no” are the minimum.',
      },
    ],
  },
  {
    id: 'doc-senior-goals',
    name: 'Senior Year Goals.txt',
    kind: 'doc',
    ext: 'txt',
    title: 'Senior Year Goals',
    modified: 'Aug 20, 2026',
    size: '2 KB',
    blocks: [
      {
        t: 'ul',
        items: [
          '☑︎ Finish the ultrasonic alarm',
          '☑︎ Launch my portfolio website',
          '☐ Build a 3-servo robot arm',
          '☐ Learn the basics of networking & Linux',
          '☐ Apply to university IT / Computer Engineering programs',
          '☐ Graduate 🎓',
        ],
      },
    ],
  },

  /* ---------- arduino sketches ---------- */
  {
    id: 'ino-distance-alarm',
    name: 'distance_alarm.ino',
    kind: 'doc',
    ext: 'ino',
    title: 'distance_alarm.ino',
    modified: 'Nov 27, 2026',
    size: '3 KB',
    blocks: [
      {
        t: 'code',
        text: `const int TRIG = 9;
const int ECHO = 10;
const int BUZZER = 8;
int limitCm = 30;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

long readDistance() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duration = pulseIn(ECHO, HIGH);
  return duration * 0.034 / 2;
}

void loop() {
  long cm = readDistance();
  Serial.println(cm);
  if (cm > 0 && cm < limitCm) {
    tone(BUZZER, 1200, 60);
    delay(map(cm, 0, limitCm, 40, 400));
  }
}`,
      },
    ],
  },
  {
    id: 'ino-button-piano',
    name: 'button_piano.ino',
    kind: 'doc',
    ext: 'ino',
    title: 'button_piano.ino',
    modified: 'Nov 15, 2026',
    size: '1 KB',
    blocks: [
      {
        t: 'code',
        text: `const int BUZZER = 8;
const int keys[] = {2, 3, 4, 5};
const int notes[] = {262, 294, 330, 349}; // C D E F

void setup() {
  for (int k : keys) pinMode(k, INPUT);
}

void loop() {
  for (int i = 0; i < 4; i++) {
    if (digitalRead(keys[i]) == HIGH) {
      tone(BUZZER, notes[i], 120);
    }
  }
}`,
      },
    ],
  },

  /* ---------- images ---------- */
  {
    id: 'img-breadboard',
    name: 'breadboard_setup.jpg',
    kind: 'image',
    src: '/img/project-arduino.jpg',
    modified: 'Nov 28, 2026',
    size: '97 KB',
  },
  {
    id: 'img-robot-arm',
    name: 'robot_arm_lab.jpg',
    kind: 'image',
    src: '/img/project-robot-arm.jpg',
    modified: 'Oct 12, 2026',
    size: '97 KB',
  },
  {
    id: 'img-robot-hand',
    name: 'humans_x_machines.jpg',
    kind: 'image',
    src: '/img/project-robot-hand.jpg',
    modified: 'Sep 3, 2026',
    size: '56 KB',
  },
  {
    id: 'img-me',
    name: 'khai.jpg',
    kind: 'image',
    src: '/img/khai-pfp.jpg',
    modified: 'Dec 13, 2026',
    size: '43 KB',
  },
]

export const fs: Record<string, FsNode> = Object.fromEntries(nodes.map((n) => [n.id, n]))

/** Items placed on the desktop / home screen, in order. */
export const desktopItems = ['projects', 'school', 'arduino', 'doc-resume', 'doc-robotics-report', 'proj-this-mac']

/** Finder sidebar favourites. */
export const finderSidebar = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'projects', label: 'Projects' },
  { id: 'school', label: 'School' },
  { id: 'arduino', label: 'Arduino Sketches' },
  { id: 'pictures', label: 'Pictures' },
]

/** Virtual folder for the desktop itself. */
export const desktopFolder: FsNode = {
  id: 'desktop',
  name: 'Desktop',
  kind: 'folder',
  children: desktopItems,
}

export function getNode(id: string): FsNode | undefined {
  if (id === 'desktop') return desktopFolder
  return fs[id]
}

/** Projects featured in Photos / widgets. */
export const featuredProjects = ['proj-ultrasonic', 'proj-manipulator', 'proj-humans-machines']

/* ------------------------------------------------------------------ */
/* Notes                                                               */
/* ------------------------------------------------------------------ */

export const notes = [
  {
    id: 'about',
    title: 'About me',
    date: 'Today',
    body: [
      profile.bio,
      'I’m in my final year of high school and planning to study IT / computer engineering next.',
      'Favourite things: robots, Marvel movies, Baymax, and finally getting a circuit to work on the first try.',
    ],
  },
  {
    id: 'skills',
    title: 'Skills & tools',
    date: 'Yesterday',
    body: profile.skills.map((s) => `• ${s}`),
  },
  {
    id: 'next',
    title: 'Building next',
    date: 'Dec 10',
    body: [
      '• 3-servo robot arm controlled by a joystick',
      '• LCD readout for the distance alarm',
      '• A small home-network dashboard on a Raspberry Pi',
    ],
  },
  {
    id: 'contact',
    title: 'Say hi 👋',
    date: 'Dec 2',
    body: [
      'Want to tell me something? Open Mail or Messages and send me a message.',
      'It’s completely anonymous — I never see your name or email.',
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

/** Recurring weekday events (0 = Sunday). */
export const weeklyEvents = [
  { day: 1, time: '3:30 PM', title: 'Robotics club', color: '#ff9f0a' },
  { day: 3, time: '4:00 PM', title: 'Arduino lab', color: '#30d158' },
  { day: 5, time: '7:00 PM', title: 'Movie night 🍿', color: '#bf5af2' },
]

export const musicTracks = [
  { title: 'Compile Time', artist: 'Lo-Fi Lab', length: '2:48' },
  { title: 'Breadboard Blues', artist: 'The Jumper Wires', length: '3:12' },
  { title: 'Hello, World', artist: 'Semicolon', length: '3:31' },
  { title: 'Servo Motion', artist: 'Kinematics', length: '2:59' },
  { title: 'Night Shift Debug', artist: 'Lo-Fi Lab', length: '4:05' },
]
