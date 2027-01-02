import { z } from 'zod';
import { type Lesson, lessonSchema } from './lessons';

const shared = {
  courseSlug: 'ai-engineering',
  moduleSlug: 'module-01-understanding-computers',
  status: 'published',
  publishedAt: '2027-01-02',
  updatedAt: '2027-01-02',
} as const;

/** The eight chapters of "Understanding computers", the first module of the AI engineering course. */
export const understandingComputersLessons: Lesson[] = z.array(lessonSchema).parse([
  {
    ...shared,
    slug: 'chapter-1-1-what-is-a-computer',
    title: 'What is a computer?',
    summary: 'Follow one question to an AI assistant and find the four jobs every computer does.',
    durationMinutes: 5,
    outcomes: [
      'Explain what a computer does in one sentence',
      'Name the four basic jobs of any computer: input, processing, output and storage',
      'Tell apart data and instructions',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'You type a question into an AI assistant on your phone, and a second later an answer appears. This module follows that one second. It starts with the simplest question: what kind of machine is in your hand?',
      },
      { type: 'heading', level: 'h2', text: 'One second on your phone' },
      {
        type: 'paragraph',
        text: 'Say you ask: what is the capital of Japan? You tap the letters, press send, and the word Tokyo appears. It feels like one thing happened. In fact four separate jobs were done, in order.',
      },
      {
        type: 'paragraph',
        text: 'First the phone took your question in. Then a program worked on it. Then the phone showed you the result. And the conversation was kept, so you can scroll back to it tomorrow.',
      },
      {
        type: 'scene',
        title: 'One question, four jobs',
        about:
          'A chat on a phone. A question is typed, the assistant works, the answer Tokyo appears and the chat is saved. Each of these moments is joined to one of four jobs: input, processing, output and storage.',
        caption: 'Every computer does these four jobs, whatever it looks like.',
        screen: {
          title: 'Assistant',
          rows: [
            { kind: 'you', text: 'What is the capital of Japan?' },
            { kind: 'status', text: 'Working' },
            { kind: 'device', text: 'Tokyo.' },
            { kind: 'note', text: 'Saved in your chats' },
          ],
        },
        points: [
          { label: 'Input', text: 'Your question goes in' },
          { label: 'Processing', text: 'A program works on it' },
          { label: 'Output', text: 'The answer comes out' },
          { label: 'Storage', text: 'The chat is kept' },
        ],
      },
      {
        type: 'paragraph',
        text: 'These four jobs have names, and every computer does all four. Not all of the work happened inside your phone: chapter 7 comes back to where the rest was done.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Input.** Data comes in from outside. Here it is the letters you tap. It could also be your voice, a photo or a reading from a sensor.',
          '**Processing.** A program follows its instructions to work on that data. You never see this part, only its result.',
          '**Output.** The result goes back out. Here it is words on a screen. It could be sound from a speaker or a page from a printer.',
          '**Storage.** Data is kept for later, so it is still there after you close the app or switch the phone off.',
        ],
      },
      { type: 'heading', level: 'h2', text: 'What did the work?' },
      {
        type: 'paragraph',
        text: 'Nothing in that exchange knew about Japan the way a person does. A set of instructions ran, and those instructions said what to do with the letters you typed. A set of instructions is called a program. The things a program works on, such as your question, are called data.',
      },
      {
        type: 'paragraph',
        text: 'This is what separates a computer from other machines. A kettle does one job, and nobody can give it another. A computer does whatever its current program says. Close the assistant, open the camera, and the same phone is now following different instructions.',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Following is not understanding',
        text: 'It is easy to think the phone knows what it is doing. It does not. It follows instructions exactly and very quickly. Anything that looks clever comes from the program and the data it was given.',
      },
      { type: 'heading', level: 'h2', text: 'So what is a computer?' },
      {
        type: 'paragraph',
        text: 'The definition is now short: a computer is a machine that follows a program to work on data. Nothing in that sentence mentions a screen or a keyboard, and computers come in very different shapes.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Personal.** Laptops and desktops that one person uses directly.',
          '**Mobile.** Phones and tablets: small, battery powered and always with you.',
          '**Embedded.** Small computers inside cars, washing machines and watches, usually with no screen or keyboard. A washing machine still takes input from its buttons, follows its program and turns the drum.',
          '**Servers.** Powerful computers in data centres that serve many people at once. The answer to your question came from one of these.',
        ],
      },
      {
        type: 'paragraph',
        text: 'An AI assistant fits the same sentence. Your question is the input, a very large program does the processing, and the answer is the output.',
      },
      {
        type: 'paragraph',
        text: 'One thing here should feel odd. A phone is glass, metal and a battery, and a program is only a list of instructions. How does one make the other do anything? That is the next chapter.',
      },
      {
        type: 'practice',
        title: 'Spot the four jobs',
        scenario:
          'You open the camera on your phone, take a photo of a friend, look at it on the screen, and find it in your gallery the next day.',
        task: 'Write down which part of this story is the input, the processing, the output and the storage.',
        hints: [
          'Input is whatever enters the computer from the outside world.',
          'Processing is the work done by a program, which you usually cannot see.',
        ],
        successCriteria: [
          'You named one thing for each of the four jobs',
          'Your input is something that enters the phone, not something it shows you',
          'Your storage explains why the photo is still there the next day',
        ],
        solution:
          'Input: light reaching the camera sensor when you press the button. Processing: the camera app turns the sensor readings into a picture. Output: the photo shown on the screen. Storage: the photo file saved on the phone, which is why it is in the gallery the next day.',
      },
      {
        type: 'knowledge_check',
        question: 'Which statement best describes a computer?',
        options: [
          {
            id: 'a',
            text: 'A machine with a screen and a keyboard',
            correct: false,
            feedback:
              'Many computers have neither. The computer inside a washing machine has no keyboard.',
          },
          {
            id: 'b',
            text: 'A machine that follows instructions to process data',
            correct: true,
            feedback: 'Correct. Being able to follow a program is what makes something a computer.',
          },
          {
            id: 'c',
            text: 'A machine that thinks for itself',
            correct: false,
            feedback: 'A computer does not think. It carries out the instructions it is given.',
          },
        ],
        explanation:
          'Shape and size do not matter. What matters is that the machine takes data in, follows a program to process it, and produces a result.',
        hint: 'Think about what a phone, a server and a car computer all have in common.',
      },
    ],
    sources: [
      {
        title: 'Computer',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Computer',
        note: 'A longer history of computers and the many forms they take.',
      },
      {
        title: 'Computer program',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Computer_program',
        note: 'What a program is and how people write one.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-2-hardware-and-software',
    title: 'Hardware and software',
    summary:
      'Hardware is the physical machine. Software is the instructions that tell it what to do.',
    durationMinutes: 6,
    outcomes: [
      'Tell apart hardware and software',
      'Name three examples of each',
      'Explain how software and hardware depend on each other',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'Chapter 1 ended on a puzzle: a phone is glass, metal and a battery, and a program is only a list of instructions. This chapter gives those two sides their names and shows how they meet.',
      },
      { type: 'heading', level: 'h2', text: 'Pick up the phone again' },
      {
        type: 'paragraph',
        text: 'Go back to the question about Japan. Some of what was involved you could hold: the screen you tapped, the battery, the chips inside the case. That is hardware. If you could drop it on your foot, it is hardware.',
      },
      {
        type: 'paragraph',
        text: 'The assistant app is different. You cannot touch it. It is a set of instructions stored on the hardware, and it is called software. A web browser, a game and a photo editor are software too. The question you typed is neither of these. It is data: the thing software works on.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Hardware.** The physical parts: screen, keyboard, battery, chips and cables. It is built once, in a factory.',
          '**Software.** Programs such as a browser, a game or the operating system. It can be changed at any time, which is why your phone receives updates.',
          '**Data.** What software works on: photos, messages, numbers and the question you typed.',
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Files are not hardware',
        text: 'A common mix-up is to call a downloaded app or a saved photo hardware because it sits on your laptop. The disk that holds it is hardware. The app and the photo are information, so they are software and data.',
      },
      { type: 'heading', level: 'h2', text: 'Neither works alone' },
      {
        type: 'paragraph',
        text: 'Hardware on its own does nothing useful. A laptop with no software is a warm metal box. Software on its own does nothing either. It is only information until some hardware carries it out.',
      },
      {
        type: 'paragraph',
        text: 'So the two are arranged in layers. The applications you use, called apps for short, sit at the top. Below them is the operating system, a special program that manages the machine. At the bottom is the hardware, which does the actual work. When you pressed send, your request passed down through these layers, and the answer came back up through them.',
      },
      {
        type: 'drawing',
        title: 'The layers of a computer',
        about:
          'Three layers from top to bottom: applications that you use, the operating system that manages the machine, and the hardware that carries out the work.',
        caption: 'Each layer relies on the one beneath it.',
        nodes: [
          {
            id: 'apps',
            label: 'Applications',
            col: 1,
            row: 1,
            note: 'The programs you open and use: a browser, a text editor',
            icon: 'app',
          },
          {
            id: 'os',
            label: 'Operating system',
            col: 1,
            row: 2,
            note: 'Manages the hardware for every app: Windows, macOS, Linux',
            icon: 'settings',
            accent: true,
          },
          {
            id: 'hardware',
            label: 'Hardware',
            col: 1,
            row: 3,
            note: 'The physical parts that do the work: chips, screen, keyboard',
            icon: 'chip',
          },
        ],
        wires: [
          { from: 'apps', to: 'os' },
          { from: 'os', to: 'hardware' },
        ],
      },
      {
        type: 'paragraph',
        text: 'In AI engineering you will meet both sides. An AI model is software, but it needs very capable hardware to run, and that hardware shapes what is possible and what it costs.',
      },
      {
        type: 'worked_example',
        title: 'Sorting a video call into hardware and software',
        scenario:
          'You join a video call on your laptop. Several things are involved: the webcam, the video call app, the microphone, the operating system and the recording you save afterwards.',
        steps: [
          {
            title: 'Find the things you can touch',
            explanation:
              'The webcam and the microphone are physical parts. They are hardware, and they provide input.',
          },
          {
            title: 'Find the programs',
            explanation:
              'The video call app and the operating system are sets of instructions. They are software.',
          },
          {
            title: 'Find what is left',
            explanation:
              'The saved recording is neither a part nor a program. It is data, created by software and stored on hardware.',
          },
        ],
        takeaway:
          'Ask two questions: can I touch it, and is it a set of instructions? That sorts almost anything into hardware, software or data.',
      },
      {
        type: 'paragraph',
        text: 'That leaves a new question. “The hardware” is not one thing. Which parts inside the case did the work?',
      },
      {
        type: 'knowledge_check',
        question: 'Which of these is software?',
        options: [
          {
            id: 'a',
            text: 'A web browser',
            correct: true,
            feedback: 'Correct. A browser is a program, a set of instructions.',
          },
          {
            id: 'b',
            text: 'A keyboard',
            correct: false,
            feedback: 'A keyboard is a physical part you can touch, so it is hardware.',
          },
          {
            id: 'c',
            text: 'A memory chip',
            correct: false,
            feedback: 'A chip is a physical part. It holds software, but it is hardware.',
          },
          {
            id: 'd',
            text: 'A charging cable',
            correct: false,
            feedback: 'A cable is a physical object, so it is hardware.',
          },
        ],
        explanation:
          'Software is instructions. Hardware is anything physical. The browser is the only item in the list that is a program.',
      },
    ],
    sources: [
      {
        title: 'Computer hardware',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Computer_hardware',
        note: 'Each physical part of a computer, with photos.',
      },
      {
        title: 'Software',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Software',
        note: 'The kinds of software and how software is made.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-3-cpu-gpu-ram-and-storage',
    title: 'CPU, GPU, RAM and storage',
    summary: 'Four parts do most of the work in a computer. Each has one clear job.',
    durationMinutes: 8,
    outcomes: [
      'Name the job of the CPU, GPU, RAM and storage',
      'Tell apart RAM and storage',
      'Explain why AI work often needs a GPU',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'Chapter 2 left the hardware as a single layer at the bottom of the stack. Look inside it and four parts do most of the work. Once you know what each one is for, computer specifications stop looking like a secret code.',
      },
      { type: 'heading', level: 'h2', text: 'Opening the assistant' },
      {
        type: 'paragraph',
        text: 'Start from the moment you tapped the assistant’s icon. Before you typed anything, the app had to be fetched from where it is kept and made ready to use. Then, as you typed, something had to carry out its instructions and draw each letter on the screen. Four parts shared that work.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**CPU.** The central processing unit, often called the processor. It carries out instructions one step after another, extremely fast, and can deal with almost any kind of task. In a kitchen it is the head chef, who can do any job.',
          '**GPU.** The graphics processing unit. It was first built to draw pictures on the screen, and it is good at doing a huge number of simple calculations at the same time. That is called working in parallel. In the kitchen it is a big team all chopping at once.',
          '**RAM.** Random-access memory: the fast working space where the computer keeps the programs and data it is using right now. When the power goes off, everything in RAM is lost. It is the worktop, cleared at closing time.',
          '**Storage.** Keeps your files and programs even when the computer is switched off. Most modern computers use a solid-state drive, or SSD. It is slower than RAM, but it holds far more and does not forget. It is the cupboards and the fridge.',
        ],
      },
      { type: 'heading', level: 'h2', text: 'Why two places to keep things?' },
      {
        type: 'paragraph',
        text: 'RAM and storage sound like the same thing, and they are not. The assistant app sits in storage while the phone is off. When you open it, it is copied into RAM, because RAM is fast enough for the CPU to work from. Your half-typed question exists only in RAM. That is why unsaved work disappears when the power cuts out.',
      },
      {
        type: 'paragraph',
        text: 'You can see the difference in how a laptop is sold. A listing gives both figures, and the storage figure is much larger. In the sample below the laptop has 16 GB of memory and 512 GB of storage, which is 32 times as much.',
      },
      {
        type: 'drawing',
        title: 'Reading a laptop listing',
        tone: 'sky',
        about:
          'A sample laptop listing with four lines: processor 8 cores, memory 16 GB, storage 512 GB and built-in graphics. Memory is RAM and is cleared at power off. Storage is the SSD and is kept. This laptop has 32 times more storage than memory.',
        caption:
          'Sample figures. Memory and storage are both counted in GB, but they are different parts.',
        nodes: [
          {
            id: 'listing',
            label: 'Laptop listing',
            note: 'Sample figures',
            icon: 'laptop',
            col: 1,
            row: 1,
            rowSpan: 3,
            rows: [
              { label: 'Processor', value: '8 cores' },
              { label: 'Memory', value: '16 GB' },
              { label: 'Storage', value: '512 GB' },
              { label: 'Graphics', value: 'Built in' },
            ],
          },
          {
            id: 'memory',
            label: 'Memory is RAM',
            icon: 'memory',
            col: 2,
            row: 1,
            tag: 'Cleared at power off',
          },
          {
            id: 'ratio',
            label: 'Storage is far larger',
            col: 2,
            row: 2,
            value: '32×',
            unit: 'the memory',
            accent: true,
          },
          {
            id: 'storage',
            label: 'Storage is the SSD',
            icon: 'storage',
            col: 2,
            row: 3,
            tag: 'Kept at power off',
          },
        ],
        wires: [
          { from: 'listing', to: 'memory' },
          { from: 'listing', to: 'storage' },
        ],
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Processor, 8 cores.** Processor is another name for the CPU. A core is one worker inside it that carries out instructions, so 8 cores can work on 8 things at the same time.',
          '**Memory, 16 GB.** This is the RAM. GB stands for gigabyte, a unit for how much can be held. Chapter 4 explains where it comes from.',
          '**Storage, 512 GB.** This is the SSD, measured in the same unit as the RAM. It is the part that keeps things when the power is off.',
          '**Graphics, built in.** This is the GPU. Built in means it is part of the same chip as the CPU, and not a separate part.',
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Memory is not storage',
        text: 'People often say "memory" when they mean storage, especially on phones. In computing, memory means RAM: the short-term working space. A full disk and too little RAM are two different problems.',
      },
      { type: 'heading', level: 'h2', text: 'How the parts work together' },
      {
        type: 'paragraph',
        text: 'Put in order: when you open a program, it is copied from storage into RAM. The CPU then reads instructions from RAM and carries them out. It reads data from RAM too, and writes its results back there. Work that involves pictures, or many similar calculations, is passed to the GPU. Your taps and key presses are the input, and they go to the CPU as well.',
      },
      {
        type: 'drawing',
        title: 'How data moves between the parts',
        about:
          'Programs are loaded from storage into RAM. The CPU works with RAM, responds to your input, and hands drawing work to the GPU, which sends the picture to the screen.',
        caption: 'Storage loads into RAM, the CPU works from RAM, and drawing goes to the GPU.',
        nodes: [
          {
            id: 'storage',
            label: 'Storage',
            col: 1,
            row: 1,
            note: 'Kept when off',
            icon: 'storage',
          },
          { id: 'ram', label: 'RAM', col: 2, row: 1, note: 'Working space', icon: 'memory' },
          {
            id: 'input',
            label: 'Input',
            col: 1,
            row: 2,
            note: 'Your taps and keys',
            icon: 'keyboard',
          },
          {
            id: 'cpu',
            label: 'CPU',
            col: 2,
            row: 2,
            note: 'Runs every step',
            icon: 'cpu',
            accent: true,
          },
          { id: 'gpu', label: 'GPU', col: 3, row: 2, note: 'Draws the picture', icon: 'screen' },
        ],
        wires: [
          { from: 'storage', to: 'ram' },
          { from: 'ram', to: 'cpu' },
          { from: 'input', to: 'cpu' },
          { from: 'cpu', to: 'gpu' },
        ],
      },
      {
        type: 'paragraph',
        text: 'AI models are made of enormous numbers of simple calculations. That is exactly what a GPU is good at, which is why AI engineers talk about GPUs so much.',
      },
      {
        type: 'paragraph',
        text: 'All four parts have one thing in common. Whatever they hold or work on, whether a question, a photo or the app itself, is kept in the same form. The next chapter shows what that form is.',
      },
      {
        type: 'practice',
        title: 'Which part is the problem?',
        scenario:
          'A friend has three complaints about their laptop. First, it slows to a crawl when twenty browser tabs are open. Second, it says there is no space left to save photos. Third, a new video game shows jerky pictures.',
        task: 'For each complaint, decide which part is most likely the limit: CPU, GPU, RAM or storage. Give a one-line reason for each.',
        hints: [
          'Ask whether the problem is about things open right now, or things kept for later.',
          'Drawing detailed pictures many times a second is a job for one part in particular.',
        ],
        successCriteria: [
          'You matched each complaint to one part',
          'Your reasons use the job of the part, not just its name',
          'You did not confuse RAM with storage',
        ],
        solution:
          'Twenty open tabs: RAM, because every open tab needs working space. No room for photos: storage, because saved files live there. Jerky game pictures: GPU, because it draws the pictures. Real faults can have more than one cause, but these are the most likely.',
      },
      {
        type: 'knowledge_check',
        question:
          'You are writing a document and the power cuts out before you save. Why is the work lost?',
        options: [
          {
            id: 'a',
            text: 'The unsaved work was only in RAM, which is cleared without power',
            correct: true,
            feedback: 'Correct. Saving copies the work from RAM to storage, which keeps it.',
          },
          {
            id: 'b',
            text: 'The CPU deletes work when it stops',
            correct: false,
            feedback: 'The CPU carries out instructions. It does not hold your document.',
          },
          {
            id: 'c',
            text: 'Storage is wiped when the power goes off',
            correct: false,
            feedback: 'Storage keeps its contents without power. That is its whole purpose.',
          },
        ],
        explanation:
          'Work in progress lives in RAM. RAM needs power to hold data, so anything not yet copied to storage disappears.',
        hint: 'Which part forgets everything when it is switched off?',
      },
    ],
    sources: [
      {
        title: 'Central processing unit',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Central_processing_unit',
        note: 'How a CPU carries out instructions, and what cores are.',
      },
      {
        title: 'Random-access memory',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Random-access_memory',
        note: 'How RAM works and why it forgets when the power goes off.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-4-bits-bytes-and-binary-numbers',
    title: 'Bits, bytes and binary numbers',
    summary:
      'Computers store everything as ones and zeros. Learn how bits, bytes and binary fit together.',
    durationMinutes: 9,
    outcomes: [
      'Explain what a bit and a byte are',
      'Convert a small binary number to a decimal number',
      'Name the common units of data size',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'Your question to the assistant was a line of letters. A photo in your gallery is colour and light. Inside the phone both are kept the same way: as ones and zeros. This chapter shows how so little can describe so much.',
      },
      { type: 'heading', level: 'h2', text: 'Bits: on or off' },
      {
        type: 'paragraph',
        text: 'Computer chips are made of tiny switches. Each switch is either off or on. We write off as 0 and on as 1. One of these values is called a bit, and it is the smallest piece of data there is.',
      },
      {
        type: 'paragraph',
        text: 'One bit can only say two things. Put bits together and the choices grow quickly: each extra bit doubles the number of different values you can write. Two bits give four values, three bits give eight, and so on.',
      },
      {
        type: 'bars',
        title: 'How many values can a group of bits hold?',
        about:
          'A group of n bits can hold 2 to the power n different values. Each extra bit doubles the count, from 2 values for 1 bit to 64 values for 6 bits.',
        caption: 'Each extra bit doubles the count.',
        measure: 'Different values',
        bars: [
          { label: '1 bit', value: 2 },
          { label: '2 bits', value: 4 },
          { label: '3 bits', value: 8 },
          { label: '4 bits', value: 16 },
          { label: '5 bits', value: 32 },
          { label: '6 bits', value: 64 },
        ],
      },
      { type: 'heading', level: 'h2', text: 'Counting in binary' },
      {
        type: 'paragraph',
        text: 'In everyday decimal numbers, each place is worth ten times the one to its right: ones, tens, hundreds. Binary numbers use only 0 and 1, and each place is worth two times the one to its right: ones, twos, fours, eights. Take the binary number 1101. Write the place values from right to left: 1, 2, 4, 8. Put 1101 under them, so 8 gets 1, 4 gets 1, 2 gets 0 and 1 gets 1. Keep each place value that has a 1 under it, and add them up: 8 + 4 + 1 = 13.',
      },
      {
        type: 'drawing',
        title: 'Reading the binary number 1101',
        about:
          'The binary number 1101 written under the place values 8, 4, 2 and 1. The places holding a 1 are 8, 4 and 1, and they add up to 13.',
        caption: 'Binary 1101 is decimal 13.',
        nodes: [
          { id: 'p8', label: '8', col: 1, row: 1, note: 'digit 1' },
          { id: 'p4', label: '4', col: 2, row: 1, note: 'digit 1' },
          { id: 'p2', label: '2', col: 3, row: 1, note: 'digit 0' },
          { id: 'p1', label: '1', col: 4, row: 1, note: 'digit 1' },
          {
            id: 'sum',
            label: '8 + 4 + 1 = 13',
            col: 1,
            row: 2,
            note: 'Add the place values that have a 1 under them',
            span: 4,
            accent: true,
          },
        ],
        wires: [
          { from: 'p8', to: 'sum' },
          { from: 'p4', to: 'sum' },
          { from: 'p1', to: 'sum' },
        ],
      },
      {
        type: 'paragraph',
        text: 'Python can check this for you. The built-in function bin() shows a number in binary, with 0b at the front to mark it as binary.',
      },
      {
        type: 'code',
        language: 'python',
        label: 'Binary in Python',
        code: 'print(bin(13))          # 0b1101\nprint(int("1101", 2))   # 13\nprint(2 ** 8)           # 256',
      },
      { type: 'heading', level: 'h2', text: 'Bytes and bigger units' },
      {
        type: 'paragraph',
        text: 'A group of 8 bits is called a byte. One byte can hold 256 different values, from 0 to 255. That is enough for one letter of plain English text. So the question “What is the capital of Japan?” takes 29 bytes: one for each letter, each space and the question mark.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Kilobyte (KB).** 1,000 bytes. A short email.',
          '**Megabyte (MB).** 1,000,000 bytes. A phone photo is a few megabytes.',
          '**Gigabyte (GB).** 1,000,000,000 bytes. A film is a few gigabytes.',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: '1,000 or 1,024?',
        text: 'You will see two conventions. In the standard one, a kilobyte is 1,000 bytes. Some systems count in steps of 1,024 instead. That unit is properly called a kibibyte (KiB), though it is often still labelled KB. This is why a new disk can look smaller than the box says.',
      },
      {
        type: 'worked_example',
        title: 'Converting 10110 to decimal',
        scenario: 'You see the binary number 10110 and want to know what it is in decimal.',
        steps: [
          {
            title: 'Write the place values',
            explanation:
              'There are five digits, so you need five place values. From right to left: 1, 2, 4, 8, 16.',
          },
          {
            title: 'Match digits to places',
            explanation: 'Reading left to right, the digits sit under 16, 8, 4, 2 and 1.',
            evidence: '16: 1   8: 0   4: 1   2: 1   1: 0',
          },
          {
            title: 'Add the places marked 1',
            explanation: 'Only 16, 4 and 2 have a 1 under them. Add those together.',
            evidence: '16 + 4 + 2 = 22',
          },
        ],
        takeaway:
          'Binary 10110 is decimal 22. The method is always the same: place values double from right to left, and you add the ones marked with a 1.',
      },
      {
        type: 'paragraph',
        text: 'These units matter in AI engineering because models and their data are large. You will often need to know whether a model of several gigabytes fits in the memory you have. Nothing so far has said who decides which program gets that memory. That is the subject of the next chapter.',
      },
      {
        type: 'knowledge_check',
        question: 'How many bits are there in one byte?',
        options: [
          {
            id: 'a',
            text: '2',
            correct: false,
            feedback: 'Two is the number of values one bit can hold, not the bits in a byte.',
          },
          {
            id: 'b',
            text: '8',
            correct: true,
            feedback: 'Correct. A byte is a group of 8 bits.',
          },
          {
            id: 'c',
            text: '10',
            correct: false,
            feedback: 'Ten is the base of decimal numbers. A byte has 8 bits.',
          },
          {
            id: 'd',
            text: '256',
            correct: false,
            feedback: '256 is how many different values a byte can hold, not how many bits it has.',
          },
        ],
        explanation:
          'A byte is 8 bits. Because each bit doubles the number of possible values, 8 bits give 2 to the power 8, which is 256 values.',
      },
    ],
    sources: [
      {
        title: 'Binary number',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Binary_number',
        note: 'More on counting and doing sums in binary.',
      },
      {
        title: 'Built-in Functions: bin()',
        publisher: 'Python Software Foundation',
        url: 'https://docs.python.org/3/library/functions.html',
        note: 'The official description of bin() and Python’s other built-in functions.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-5-operating-systems-and-applications',
    title: 'Operating systems and applications',
    summary:
      'The operating system manages the computer so that applications can get on with their jobs.',
    durationMinutes: 7,
    outcomes: [
      'Explain what an operating system does',
      'Tell apart an operating system and an application',
      'Trace what happens when you open an application',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'When you tapped the assistant’s icon, you did not tell the phone where the app was kept, how much memory to give it or how to draw its window. Something did all of that for you. It is the operating system, and nothing on your computer runs without it.',
      },
      { type: 'heading', level: 'h2', text: 'What an operating system does' },
      {
        type: 'paragraph',
        text: 'An operating system, or OS, is the software that manages the hardware. Windows, macOS, Linux, Android and iOS are all operating systems. It starts when you switch the computer on and keeps running until you switch it off. It has four main jobs.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Shares the CPU and RAM.** Every running program gets a turn on the CPU and some working space.',
          '**Organises storage.** It arranges what is kept into files and folders.',
          '**Handles devices.** The screen, keyboard, sound and network all go through it.',
          '**Keeps programs apart.** It stops one program from interfering with another.',
        ],
      },
      { type: 'heading', level: 'h2', text: 'Applications: software for a task' },
      {
        type: 'paragraph',
        text: 'An application, or app, is software made for a particular task: browsing the web, writing a document, editing a video. The assistant is an app. So is a browser, which shows web pages, and a code editor, which is a program for writing code. Apps do not control the hardware directly. They ask the operating system, and the operating system does it for them. Because every app goes through it, the operating system can share the hardware fairly and keep apps apart.',
      },
      {
        type: 'drawing',
        title: 'Apps ask, the operating system manages',
        about:
          'Two applications on the left send requests to the operating system in the middle, which controls three groups of hardware on the right: processor and memory, storage, and devices.',
        caption: 'Every app goes through the operating system to reach the hardware.',
        nodes: [
          {
            id: 'browser',
            label: 'Browser',
            col: 1,
            row: 1,
            note: 'Shows web pages',
            icon: 'globe',
          },
          {
            id: 'editor',
            label: 'Code editor',
            col: 1,
            row: 3,
            note: 'For writing code',
            icon: 'code',
          },
          {
            id: 'os',
            label: 'Operating system',
            col: 2,
            row: 2,
            note: 'Manages hardware',
            icon: 'settings',
            accent: true,
          },
          { id: 'cpu-ram', label: 'CPU and RAM', col: 3, row: 1, note: 'Shared out', icon: 'cpu' },
          {
            id: 'storage',
            label: 'Storage',
            col: 3,
            row: 2,
            note: 'Read and written',
            icon: 'storage',
          },
          {
            id: 'devices',
            label: 'Devices',
            col: 3,
            row: 3,
            note: 'Screen and sound',
            icon: 'screen',
          },
        ],
        wires: [
          { from: 'browser', to: 'os' },
          { from: 'editor', to: 'os' },
          { from: 'os', to: 'cpu-ram' },
          { from: 'os', to: 'storage' },
          { from: 'os', to: 'devices' },
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'The desktop is not the whole operating system',
        text: 'The windows, icons and menus you see are only the visible part. Most of the operating system works out of sight. Many servers run an operating system with no desktop at all, and you control them by typing commands.',
      },
      { type: 'heading', level: 'h2', text: 'What happens when you open an app' },
      {
        type: 'paragraph',
        text: 'Opening the assistant feels instant, but the operating system does several things in order. A program that has been loaded and is running is called a process.',
      },
      {
        type: 'drawing',
        title: 'Opening an application',
        about:
          'The five steps the operating system takes between your tap and a working window: it notices the tap, finds the program file, loads it into RAM, starts the process and shows the window.',
        caption: 'Five steps, in well under a second.',
        nodes: [
          {
            id: 's1',
            label: 'You tap',
            col: 1,
            row: 1,
            note: 'The operating system notices the tap on the app icon',
            step: 1,
          },
          {
            id: 's2',
            label: 'Find the program',
            col: 1,
            row: 2,
            note: 'It finds the program file for the app in storage',
            step: 2,
          },
          {
            id: 's3',
            label: 'Load into RAM',
            col: 1,
            row: 3,
            note: 'It copies the program into RAM and sets aside working space',
            step: 3,
          },
          {
            id: 's4',
            label: 'Start the process',
            col: 1,
            row: 4,
            note: 'The CPU begins carrying out the program instructions',
            step: 4,
          },
          {
            id: 's5',
            label: 'Show the window',
            col: 1,
            row: 5,
            note: 'The app asks the operating system to draw its window',
            step: 5,
          },
        ],
        wires: [
          { from: 's1', to: 's2' },
          { from: 's2', to: 's3' },
          { from: 's3', to: 's4' },
          { from: 's4', to: 's5' },
        ],
      },
      {
        type: 'paragraph',
        text: 'As an AI engineer you will install tools, run programs and start servers. All of that means asking an operating system, most often Linux, to do things for you.',
      },
      {
        type: 'paragraph',
        text: 'One of those steps went by quickly: the operating system “finds the program file”. Where does it look, and what exactly is a file?',
      },
      {
        type: 'practice',
        title: 'Operating system or application?',
        scenario:
          'Here are six pieces of software: Windows, a web browser, Linux, a spreadsheet program, Android and a music player.',
        task: 'Sort the six into two groups: operating systems and applications. Then write one sentence saying what the applications rely on the operating system for.',
        hints: [
          'Ask whether it manages the whole device or helps with one task.',
          'An operating system is already running before you open anything.',
        ],
        successCriteria: [
          'You placed three items in each group',
          'Your sentence mentions at least one thing the operating system manages',
        ],
        solution:
          'Operating systems: Windows, Linux, Android. Applications: web browser, spreadsheet program, music player. The applications rely on the operating system to give them CPU time and memory, to read and save files, and to use the screen, speakers and network.',
      },
      {
        type: 'knowledge_check',
        question: 'Which of these is a job of the operating system?',
        options: [
          {
            id: 'a',
            text: 'Sharing the CPU and RAM between running programs',
            correct: true,
            feedback: 'Correct. Managing shared hardware is the core job of an operating system.',
          },
          {
            id: 'b',
            text: 'Checking the spelling in your essay',
            correct: false,
            feedback: 'That is a task for an application, such as a word processor.',
          },
          {
            id: 'c',
            text: 'Applying a filter to a photo',
            correct: false,
            feedback: 'A photo app does this. The operating system only provides the resources.',
          },
        ],
        explanation:
          'The operating system manages hardware and shares it between programs. Task-specific work, such as editing text or photos, belongs to applications.',
      },
    ],
    sources: [
      {
        title: 'Operating system',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Operating_system',
        note: 'The jobs of an operating system and the main ones in use today.',
      },
      {
        title: 'Application software',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Application_software',
        note: 'The kinds of apps and how they differ from the operating system.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-6-files-directories-and-file-formats',
    title: 'Files, directories and file formats',
    summary:
      'Files hold data, directories organise files, and a format says how to read what is inside.',
    durationMinutes: 8,
    outcomes: [
      'Explain what a file, a directory and a path are',
      'Trace a path from the top directory down to a file',
      'Tell apart common file formats by their extension',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'Chapter 5 said the operating system finds the program file. The assistant app is a file. So is every photo in your gallery and every song you have downloaded. Knowing how files are named, organised and read is a basic skill for any programmer.',
      },
      { type: 'heading', level: 'h2', text: 'Files and directories' },
      {
        type: 'paragraph',
        text: 'A file is a named collection of data kept in storage. A photo, a song and a piece of code are each stored as a file. Inside, every file is just a sequence of bytes.',
      },
      {
        type: 'paragraph',
        text: 'A directory is a container that holds files and other directories. Directory and folder mean the same thing. Because directories can sit inside directories, they form a tree with one top directory, called the root. The picture below shows one small branch of such a tree. At the left is sam, a home directory: the directory that belongs to one person who uses the computer. It holds two directories, documents and projects, and they hold three files. The ending of each file name, such as .pdf or .csv, tells you what kind of file it is, which the last part of this chapter explains.',
      },
      {
        type: 'drawing',
        title: 'A small directory tree',
        about:
          'A home directory called sam contains two directories, documents and projects. Documents holds cv.pdf. Projects holds data.csv and notes.txt.',
        caption: 'The full path of notes.txt is /home/sam/projects/notes.txt.',
        nodes: [
          {
            id: 'sam',
            label: 'sam',
            col: 1,
            row: 2,
            note: 'Home directory',
            icon: 'folder',
            accent: true,
          },
          {
            id: 'documents',
            label: 'documents',
            col: 2,
            row: 1,
            note: 'A directory',
            icon: 'folder',
          },
          {
            id: 'projects',
            label: 'projects',
            col: 2,
            row: 3,
            note: 'A directory',
            icon: 'folder',
          },
          { id: 'cv', label: 'cv.pdf', col: 3, row: 1, note: 'A PDF document', icon: 'file' },
          { id: 'data', label: 'data.csv', col: 3, row: 2, note: 'A table of data', icon: 'table' },
          { id: 'notes', label: 'notes.txt', col: 3, row: 3, note: 'Plain text', icon: 'file' },
        ],
        wires: [
          { from: 'sam', to: 'documents' },
          { from: 'sam', to: 'projects' },
          { from: 'documents', to: 'cv' },
          { from: 'projects', to: 'data' },
          { from: 'projects', to: 'notes' },
        ],
      },
      { type: 'heading', level: 'h2', text: 'Paths: the address of a file' },
      {
        type: 'paragraph',
        text: 'A path is the address of a file. It lists the directories you pass through to reach it. On Linux and macOS the parts are separated by a forward slash, as in /home/sam/projects/notes.txt. On Windows a path looks like C:\\Users\\sam\\projects\\notes.txt.',
      },
      {
        type: 'paragraph',
        text: 'Two files can have the same name as long as they are in different directories, because their paths are different.',
      },
      {
        type: 'drawing',
        title: 'The path to notes.txt',
        tone: 'sky',
        about:
          'The path /home/sam/projects/notes.txt read from the top down: the root, then the directory home, then sam, then projects, and last the file notes.txt.',
        caption: 'Written on one line: /home/sam/projects/notes.txt',
        nodes: [
          {
            id: 'root',
            label: '/',
            note: 'The root, at the top of the tree',
            icon: 'storage',
            col: 1,
            row: 1,
          },
          {
            id: 'home',
            label: 'home',
            note: 'A directory inside the root',
            icon: 'folder',
            col: 1,
            row: 2,
          },
          {
            id: 'sam',
            label: 'sam',
            note: 'A directory inside home',
            icon: 'folder',
            col: 1,
            row: 3,
          },
          {
            id: 'projects',
            label: 'projects',
            note: 'A directory inside sam',
            icon: 'folder',
            col: 1,
            row: 4,
          },
          {
            id: 'file',
            label: 'notes.txt',
            note: 'The file, holding plain text',
            icon: 'file',
            col: 1,
            row: 5,
            accent: true,
          },
        ],
        wires: [
          { from: 'root', to: 'home' },
          { from: 'home', to: 'sam' },
          { from: 'sam', to: 'projects' },
          { from: 'projects', to: 'file' },
        ],
      },
      {
        type: 'worked_example',
        title: 'Reading a path',
        scenario:
          'A tutorial tells you to open /home/sam/projects/notes.txt, the path in the picture above. Here is how to read it.',
        steps: [
          {
            title: 'Start at the root',
            explanation:
              'The first forward slash is the root, the top of the tree. Every full path on Linux and macOS starts there.',
          },
          {
            title: 'Walk down the directories',
            explanation:
              'Each name followed by a slash is a directory inside the previous one: home, then sam, then projects.',
          },
          {
            title: 'Read the file name',
            explanation:
              'The last part, notes.txt, is the file. The extension .txt tells you it holds plain text.',
          },
        ],
        takeaway:
          'A path reads like directions: start at the root, go down one directory at a time, and the last part is the file you want.',
      },
      { type: 'heading', level: 'h2', text: 'File formats and extensions' },
      {
        type: 'paragraph',
        text: 'A file format is an agreed way of arranging the bytes in a file so that programs know how to read them. The extension, the part of the name after the last dot, is a label that hints at the format.',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**.txt** is plain text.',
          '**.csv** is a table written as text, with commas between values.',
          '**.json** is structured data written as text.',
          '**.jpg and .png** are images.',
          '**.py** is Python code, which is also plain text.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Text files store each character as one or more bytes, following a rule called an encoding. The most common encoding is UTF-8. It uses one byte for plain English letters and up to four bytes for other characters.',
      },
      {
        type: 'bars',
        title: 'Bytes used by one character in UTF-8',
        about:
          'In the UTF-8 encoding the letter A takes 1 byte, the accented letter é takes 2, the euro sign takes 3 and a typical emoji takes 4.',
        caption: 'Plain English letters take one byte. Other characters take up to four.',
        measure: 'Bytes for one character',
        bars: [
          { label: 'Letter A', value: 1 },
          { label: 'Letter é', value: 2 },
          { label: 'Euro sign €', value: 3 },
          { label: 'Typical emoji', value: 4 },
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Renaming does not convert',
        text: 'Changing photo.png to photo.jpg does not turn it into a JPEG. The bytes inside are unchanged. Only the label is different, and some programs may now fail to open it. To change the format you must convert the file with a suitable program.',
      },
      {
        type: 'paragraph',
        text: 'In AI engineering, training data, model files and settings all arrive as files. You will read and write CSV and JSON files constantly. Every file so far has been on the computer in front of you. The answer about Japan did not come from there, and the next chapter follows it.',
      },
      {
        type: 'knowledge_check',
        question: 'What does the extension in report.pdf tell you?',
        options: [
          {
            id: 'a',
            text: 'The format the file is expected to be in',
            correct: true,
            feedback: 'Correct. The extension is a label that hints at how the bytes are arranged.',
          },
          {
            id: 'b',
            text: 'The directory the file is stored in',
            correct: false,
            feedback: 'The directory is given by the path, not by the extension.',
          },
          {
            id: 'c',
            text: 'How large the file is',
            correct: false,
            feedback: 'The extension says nothing about size. A PDF can be tiny or huge.',
          },
          {
            id: 'd',
            text: 'Who created the file',
            correct: false,
            feedback: 'The extension does not record the author.',
          },
        ],
        explanation:
          'An extension is a hint about the file format. The operating system uses it to choose which program should open the file.',
      },
    ],
    sources: [
      {
        title: 'Computer file',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Computer_file',
        note: 'How files are named, stored and organised.',
      },
      {
        title: 'UTF-8',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/UTF-8',
        note: 'How UTF-8 turns every character into one to four bytes.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-7-local-computers-servers-and-cloud-computers',
    title: 'Local computers, servers and cloud computers',
    summary: 'Some programs run on the computer in front of you. Many run on computers far away.',
    durationMinutes: 7,
    outcomes: [
      'Tell apart a local computer, a server and a cloud computer',
      'Trace a request from your device to a server and back',
      'Explain why large AI models usually run in the cloud',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'Chapter 1 made a promise: not all of the work on your question happened inside your phone. This chapter shows where the rest was done. Often your device only asks, and a computer somewhere else does the heavy lifting.',
      },
      { type: 'heading', level: 'h2', text: 'Local: the computer in front of you' },
      {
        type: 'paragraph',
        text: 'Your local computer is the one you are using directly: your laptop, desktop or phone. When a program runs locally, your own CPU, RAM and storage do the work. A calculator app works this way, which is why it still works with no internet connection.',
      },
      { type: 'heading', level: 'h2', text: 'Servers: computers that answer requests' },
      {
        type: 'paragraph',
        text: 'A server is a computer whose job is to provide something to other computers over a network. A network is a group of computers joined together so that they can send data to each other, and the internet is the worldwide network that joins them all. The computer that asks is called the client. When you open a website, your browser is the client. It sends a request, and a server sends back a response. When you pressed send on your question, the assistant app was the client.',
      },
      {
        type: 'drawing',
        title: 'A request travels to a server',
        about:
          'Your device sends a request, the internet carries it, and a server in a data centre does the work using its own storage. The response comes back the same way.',
        caption: 'The request goes right. The response comes back the same way.',
        nodes: [
          {
            id: 'device',
            label: 'Your device',
            col: 1,
            row: 1,
            note: 'Sends the request',
            icon: 'phone',
          },
          {
            id: 'internet',
            label: 'The internet',
            col: 2,
            row: 1,
            note: 'Carries it across',
            icon: 'globe',
          },
          {
            id: 'server',
            label: 'Server',
            col: 3,
            row: 1,
            note: 'Does the work',
            icon: 'server',
            accent: true,
          },
          {
            id: 'storage',
            label: 'Storage',
            col: 3,
            row: 2,
            note: 'Keeps its data',
            icon: 'database',
          },
        ],
        wires: [
          { from: 'device', to: 'internet' },
          { from: 'internet', to: 'server' },
          { from: 'server', to: 'storage' },
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'A server is an ordinary computer',
        text: 'A server is not a different kind of machine. It has a CPU, RAM, storage and an operating system, just like your laptop. What makes it a server is its job: waiting for requests and answering them.',
      },
      { type: 'heading', level: 'h2', text: 'Cloud: renting computers over the internet' },
      {
        type: 'paragraph',
        text: 'Cloud computing means renting servers that belong to someone else and using them over the internet. Companies such as Amazon, Microsoft and Google own huge data centres, which are buildings filled with servers, and rent out computing power by the hour or the second. That gives three answers to the question “where does the program run?”',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          '**Local.** On your own device. It works offline, and it is limited by your own hardware.',
          '**Server.** On a computer that answers requests from many clients.',
          '**Cloud.** On rented servers in a data centre, reached over the internet. The cloud is not in the sky. It is other people’s computers in large buildings.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Large AI models need far more GPU power and memory than a typical laptop has. That is why most AI applications send your request to a model running on cloud servers. Your question about Japan travelled to one, was answered there, and the word Tokyo travelled back.',
      },
      {
        type: 'paragraph',
        text: 'One piece is still missing. On that server a program ran, and a person wrote that program as text. How does text become something a CPU can carry out?',
      },
      {
        type: 'practice',
        title: 'Local or remote?',
        scenario:
          'Think about four actions: working out 18 times 24 in a calculator app, watching a film on a streaming service, editing a photo already saved on your phone, and sending a question to an online AI chatbot.',
        task: 'For each action, decide whether the main work happens on your local device or on a server. Use this test: would it still work in aeroplane mode?',
        hints: [
          'If it needs the internet to work at all, a server is involved.',
          'Data that is already on your device can be worked on locally.',
        ],
        successCriteria: [
          'You gave an answer for all four actions',
          'You used the offline test to justify each one',
        ],
        solution:
          'Calculator: local, it works offline. Streaming a film: a server sends the film to your device over the internet. Editing a saved photo: local, the file and the app are both on your phone. Online AI chatbot: a server, usually in the cloud, runs the model and sends back the answer.',
      },
      {
        type: 'knowledge_check',
        question: 'What makes a computer a server?',
        options: [
          {
            id: 'a',
            text: 'It is larger and more expensive than a laptop',
            correct: false,
            feedback: 'Many servers are powerful, but size and price are not what define one.',
          },
          {
            id: 'b',
            text: 'It provides a service to other computers over a network',
            correct: true,
            feedback: 'Correct. A server is defined by its role: answering requests from clients.',
          },
          {
            id: 'c',
            text: 'It has no operating system',
            correct: false,
            feedback: 'Servers do have an operating system, very often Linux.',
          },
        ],
        explanation:
          'Server describes a role, not a type of hardware. Even an old laptop becomes a server if it answers requests from other computers.',
        hint: 'Think about what the server does for the client.',
      },
    ],
    sources: [
      {
        title: 'Server (computing)',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Server_(computing)',
        note: 'The kinds of server and what each one provides.',
      },
      {
        title: 'Cloud computing',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Cloud_computing',
        note: 'How renting computers works and who offers it.',
      },
    ],
  },
  {
    ...shared,
    slug: 'chapter-1-8-how-software-is-executed',
    title: 'How software is executed',
    summary: 'Code written by people must be translated into machine code before a CPU can run it.',
    durationMinutes: 9,
    outcomes: [
      'Explain why source code has to be translated before it runs',
      'Tell apart a compiler and an interpreter',
      'Trace what happens when you run a short Python script',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'This is the last step of the journey. On the server that answered your question a program ran, and a person wrote that program in words and symbols that people can read. A CPU understands none of it. This chapter follows the path from that text to a running program.',
      },
      { type: 'heading', level: 'h2', text: 'Source code and machine code' },
      {
        type: 'paragraph',
        text: 'The code a person writes is called source code. It is plain text in a programming language such as Python. Programming languages are designed to be readable by people.',
      },
      {
        type: 'paragraph',
        text: 'A CPU only understands machine code: very simple instructions written as binary numbers, such as "add these two values" or "copy this value". So something has to translate your source code into machine code.',
      },
      { type: 'heading', level: 'h2', text: 'Compilers and interpreters' },
      {
        type: 'paragraph',
        text: 'There are two main ways to do the translation. A compiler translates the whole program in advance and saves the result as a machine code file, which you can then run as often as you like. An interpreter is a program that reads your source code and carries it out straight away, each time you run it. Languages such as C, C++ and Rust use a compiler, and on Windows the file it produces often ends in .exe. Python uses an interpreter, which must be installed before your code can run.',
      },
      {
        type: 'drawing',
        title: 'Two routes from source code to the CPU',
        about:
          'Source code reaches the CPU by one of two routes. On the top route a compiler produces a machine code file, which the CPU runs. On the bottom route an interpreter reads the code and carries it out directly.',
        caption: 'A compiler translates first. An interpreter works as the program runs.',
        nodes: [
          {
            id: 'source',
            label: 'Source code',
            col: 1,
            row: 2,
            note: 'Text you write',
            icon: 'code',
          },
          {
            id: 'compiler',
            label: 'Compiler',
            col: 2,
            row: 1,
            note: 'Translates it all',
            icon: 'settings',
          },
          {
            id: 'machine',
            label: 'Machine code',
            col: 3,
            row: 1,
            note: 'A saved file',
            icon: 'file',
          },
          {
            id: 'interpreter',
            label: 'Interpreter',
            col: 2,
            row: 3,
            note: 'Runs it directly',
            icon: 'terminal',
          },
          {
            id: 'cpu',
            label: 'CPU',
            col: 3,
            row: 2,
            note: 'Carries it out',
            icon: 'cpu',
            accent: true,
          },
        ],
        wires: [
          { from: 'source', to: 'compiler' },
          { from: 'compiler', to: 'machine' },
          { from: 'machine', to: 'cpu' },
          { from: 'source', to: 'interpreter' },
          { from: 'interpreter', to: 'cpu' },
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'The CPU never reads Python',
        text: 'It is tempting to think the computer understands Python. It does not. The Python interpreter is itself a machine code program. It reads your text and does the work on your behalf, which is why Python must be installed before a .py file can run.',
      },
      { type: 'heading', level: 'h2', text: 'Running a Python script' },
      {
        type: 'paragraph',
        text: 'A script is a short program saved in a file. Here is one saved as total.py. You run it by typing python total.py in a terminal, a window where you type commands. On some systems the command is python3.',
      },
      {
        type: 'code',
        language: 'python',
        label: 'total.py',
        code: 'price = 4\nquantity = 3\ntotal = price * quantity\nprint("Total:", total)',
      },
      {
        type: 'paragraph',
        text: 'When it runs, the terminal shows Total: 12. The picture below shows what happened between pressing Enter and seeing that line. In the third step Python turns your code into a compact internal form called bytecode. A mistake in the grammar of the code is reported at that point, before any line runs.',
      },
      {
        type: 'drawing',
        title: 'What happens when you run total.py',
        about:
          'Five steps from typing the command to seeing the output: the operating system starts Python, the interpreter reads the file, checks and prepares the code, runs each line, and shows the output.',
        caption: 'Every chapter of this module appears in these five steps.',
        nodes: [
          {
            id: 's1',
            label: 'Start Python',
            col: 1,
            row: 1,
            note: 'The operating system loads the Python interpreter into RAM',
            step: 1,
          },
          {
            id: 's2',
            label: 'Read the file',
            col: 1,
            row: 2,
            note: 'The interpreter reads the text of total.py from storage',
            step: 2,
          },
          {
            id: 's3',
            label: 'Check and translate',
            col: 1,
            row: 3,
            note: 'It checks the code is valid Python and prepares it to run',
            step: 3,
          },
          {
            id: 's4',
            label: 'Run each line',
            col: 1,
            row: 4,
            note: 'Line by line, the CPU does the work and values stay in RAM',
            step: 4,
          },
          {
            id: 's5',
            label: 'Show the output',
            col: 1,
            row: 5,
            note: 'print asks the operating system to show Total: 12',
            step: 5,
          },
        ],
        wires: [
          { from: 's1', to: 's2' },
          { from: 's2', to: 's3' },
          { from: 's3', to: 's4' },
          { from: 's4', to: 's5' },
        ],
      },
      {
        type: 'paragraph',
        text: 'Most AI engineering is done in Python, so this is the path your own code will take every time you run it.',
      },
      {
        type: 'worked_example',
        title: 'Tracing total.py line by line',
        scenario:
          'You want to predict what total.py prints before you run it, by following the interpreter one line at a time.',
        steps: [
          {
            title: 'Line 1: price = 4',
            explanation: 'The interpreter stores the number 4 in RAM and gives it the name price.',
            evidence: 'price is 4',
          },
          {
            title: 'Line 2: quantity = 3',
            explanation: 'It stores the number 3 and gives it the name quantity.',
            evidence: 'price is 4, quantity is 3',
          },
          {
            title: 'Line 3: total = price * quantity',
            explanation:
              'It looks up both values, asks the CPU to multiply them, and stores the result under the name total.',
            evidence: 'total is 12',
          },
          {
            title: 'Line 4: print("Total:", total)',
            explanation:
              'It sends the text Total: and the value of total to the screen, with a space between them.',
            evidence: 'Total: 12',
          },
        ],
        takeaway:
          'A program runs from the top, one line at a time, and each line can use the values stored by the lines before it.',
      },
      {
        type: 'paragraph',
        text: 'That closes the loop. One question to an assistant used everything in this module: input and output, hardware and software, the four parts, bits and bytes, an operating system, files, a server far away, and a program that someone wrote. You now know what sits underneath every program you will write.',
      },
      {
        type: 'knowledge_check',
        question: 'What is the main difference between a compiler and an interpreter?',
        options: [
          {
            id: 'a',
            text: 'A compiler translates the whole program in advance. An interpreter carries the code out as it runs.',
            correct: true,
            feedback:
              'Correct. One produces a machine code file first. The other works each time you run the code.',
          },
          {
            id: 'b',
            text: 'A compiler is hardware and an interpreter is software',
            correct: false,
            feedback: 'Both are software. Each is a program that works on your source code.',
          },
          {
            id: 'c',
            text: 'An interpreter lets the CPU read source code directly',
            correct: false,
            feedback: 'The CPU only ever runs machine code. The interpreter does the reading.',
          },
        ],
        explanation:
          'Both tools bridge the gap between source code and machine code. A compiler does the translation once, beforehand. An interpreter does the work every time the program runs.',
        hint: 'Think about when the translation happens.',
      },
    ],
    sources: [
      {
        title: 'Interpreter (computing)',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Interpreter_(computing)',
        note: 'How interpreters work and how they compare with compilers.',
      },
      {
        title: 'Using the Python Interpreter',
        publisher: 'Python Software Foundation',
        url: 'https://docs.python.org/3/tutorial/interpreter.html',
        note: 'The official guide to starting Python and running a file.',
      },
    ],
  },
]);
