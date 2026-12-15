// Ready-to-use sample subjects for beginners.
// Selecting a sample loads its subject, title and study content into the tools.

import type { Level } from "../lib/types";

export interface SampleTopic {
  name: string;
  content: string;
}

export interface Sample {
  id: string;
  subject: string;
  title: string;
  level: Level;
  classOrSemester: string;
  emoji: string;
  topics: SampleTopic[];
}

export const SAMPLES: Sample[] = [
  {
    id: "cs",
    subject: "Computer Science",
    title: "Introduction to Computing",
    level: "University",
    classOrSemester: "Semester 1",
    emoji: "💻",
    topics: [
      {
        name: "Introduction to Computers",
        content:
          "A computer is an electronic device that accepts data, processes it according to instructions and produces useful information. Computers work in four basic steps called input, processing, storage and output. Data is raw facts and figures that have no meaning until they are processed. Information is processed data that is meaningful and useful for decision making. Computers are fast, accurate and able to store huge amounts of data, such as photos, documents and videos.",
      },
      {
        name: "Hardware and Software",
        content:
          "Hardware is the physical part of a computer that can be seen and touched. Examples of hardware include the keyboard, monitor, mouse and motherboard. Software is a set of instructions that tells the hardware what to do. System software controls the computer and includes operating systems and device drivers. Application software helps users perform specific tasks, such as Microsoft Word for writing documents and a web browser for searching the internet. Hardware and software depend on each other because hardware cannot work without software.",
      },
      {
        name: "Input and Output Devices",
        content:
          "An input device is a hardware device that sends data and instructions into a computer. Keyboards, mice, scanners, microphones and webcams are common input devices. An output device is a hardware device that presents processed information to the user. Monitors, printers and speakers are common output devices. A touchscreen is both an input device and an output device because it accepts touch and also displays information.",
      },
      {
        name: "CPU and Memory",
        content:
          "The CPU is the central processing unit and acts as the brain of the computer. The CPU executes instructions and performs calculations. The control unit directs the flow of data and instructions inside the CPU. The arithmetic logic unit performs mathematical calculations and logical comparisons. RAM is the main memory of a computer that temporarily stores data and programs currently in use. RAM is volatile memory, which means its contents are lost when the power is switched off. ROM is read-only memory that permanently stores the start-up instructions of a computer. Storage devices such as hard disks and solid state drives keep data permanently even when the computer is turned off.",
      },
      {
        name: "Operating Systems",
        content:
          "An operating system is system software that manages computer hardware and provides services for application programs. Windows, Linux, macOS and Android are popular examples of operating systems. The operating system performs process management, memory management, file management and device management. A user interface allows people to communicate with the operating system, and it can be graphical or text based. A graphical user interface uses windows, icons and menus so that users can work easily with a mouse or touch.",
      },
      {
        name: "Computer Networks",
        content:
          "A computer network is a group of connected computers that share data and resources. A LAN is a local area network that connects computers within a small area such as a school or office. A WAN is a wide area network that connects computers across cities or countries, and the internet is the largest example. A router is a device that forwards data between different networks. A switch is a device that connects several computers inside the same local network. Networks allow users to share files, printers and internet connections, which saves money and time.",
      },
      {
        name: "Cybersecurity Basics",
        content:
          "Cybersecurity is the practice of protecting computers, networks and data from unauthorized access and attacks. Malware is malicious software designed to damage a computer or steal information. Viruses, worms and ransomware are common types of malware. Phishing is a trick in which attackers send fake messages to steal passwords or personal information. A strong password should be long and contain letters, numbers and symbols. A firewall is a security system that monitors and filters network traffic. Regular software updates and backups help protect users from attacks and data loss.",
      },
      {
        name: "CIA Triad",
        content:
          "The CIA Triad is a security model built on three principles called confidentiality, integrity and availability. Confidentiality means that information is available only to authorized people. Encryption and passwords are used to protect confidentiality. Integrity means that data stays accurate and is not changed by unauthorized people. Hashing and digital signatures help to check integrity. Availability means that systems and data are accessible to authorized users whenever they are needed. Backups and reliable power supplies improve availability.",
      },
    ],
  },
  {
    id: "bio",
    subject: "Biology",
    title: "Fundamentals of Biology",
    level: "College",
    classOrSemester: "First Year",
    emoji: "🧬",
    topics: [
      {
        name: "Introduction to Biology",
        content:
          "Biology is the scientific study of living organisms and their interactions with the environment. All living things show common characteristics such as growth, reproduction, movement, respiration and response to stimuli. A cell is the basic structural and functional unit of life. Organisms can be unicellular, which means they consist of a single cell, or multicellular, which means they consist of many cells. Biology has many branches, such as botany, zoology, genetics and microbiology.",
      },
      {
        name: "Cell Structure",
        content:
          "The cell membrane is a thin layer that surrounds the cell and controls which substances enter and leave. Cytoplasm is a jelly-like fluid that fills the cell and holds the organelles in place. The nucleus is the control center of the cell and contains the genetic material. Prokaryotic cells are simple cells that have no true nucleus, such as bacteria. Eukaryotic cells are complex cells that have a true nucleus and membrane-bound organelles, such as plant and animal cells. Plant cells also have a rigid cell wall and large vacuoles that are not found in animal cells.",
      },
      {
        name: "Cell Organelles",
        content:
          "Mitochondria are organelles that release energy from food during cellular respiration, so they are called the powerhouse of the cell. Ribosomes are tiny organelles that build proteins by joining amino acids together. The endoplasmic reticulum is a network of membranes that transports materials inside the cell. The Golgi apparatus is an organelle that modifies, packages and sends out proteins from the cell. Lysosomes are organelles that contain enzymes to digest waste materials and worn-out cell parts. Chloroplasts are organelles found in plant cells that contain chlorophyll and carry out photosynthesis.",
      },
      {
        name: "Photosynthesis",
        content:
          "Photosynthesis is the process by which green plants make glucose from carbon dioxide and water using light energy. Photosynthesis takes place in the chloroplasts, which contain the green pigment chlorophyll. Chlorophyll absorbs sunlight and converts it into chemical energy. The overall equation of photosynthesis is carbon dioxide plus water, in the presence of light, produces glucose and oxygen. Oxygen is released into the air as a by-product and is used by living organisms for respiration. Light intensity, carbon dioxide concentration and temperature are the main factors that affect the rate of photosynthesis.",
      },
      {
        name: "Human Body Systems",
        content:
          "The digestive system breaks down food into small nutrients that the body can absorb. The respiratory system takes in oxygen and removes carbon dioxide through the lungs. The circulatory system transports blood, oxygen and nutrients around the body, and the heart is the main organ of this system. The nervous system controls and coordinates body activities, and it consists of the brain, spinal cord and nerves. The skeletal system supports the body, protects organs and allows movement together with muscles. The excretory system removes waste products such as urea from the body, and the kidneys are its main organs.",
      },
      {
        name: "Genetics",
        content:
          "Genetics is the branch of biology that studies heredity and variation. Heredity is the transfer of characteristics from parents to their offspring. DNA is the molecule that carries the genetic instructions of living organisms. A gene is a small section of DNA that controls a particular characteristic. Chromosomes are thread-like structures made of DNA and proteins that are found in the nucleus. Human body cells contain 46 chromosomes arranged in 23 pairs. Gregor Mendel is known as the father of genetics because he discovered the basic laws of inheritance by experimenting with pea plants. An allele is an alternative form of a gene, and a dominant allele hides the effect of a recessive allele.",
      },
    ],
  },
  {
    id: "phy",
    subject: "Physics",
    title: "Mechanics and Circuits",
    level: "College",
    classOrSemester: "First Year",
    emoji: "⚛️",
    topics: [
      {
        name: "Introduction to Physics",
        content:
          "Physics is the branch of science that studies matter, energy and the forces that act between them. A physical quantity is a property that can be measured, such as length, mass and time. Base quantities are the fundamental quantities from which other quantities are derived. The SI system is the international system of units, in which length is measured in metres, mass in kilograms and time in seconds. Measurement is the process of comparing an unknown quantity with a standard unit. Scientists reduce errors by repeating measurements and using precise instruments.",
      },
      {
        name: "Motion",
        content:
          "Motion is the change in the position of an object with respect to time and a reference point. Rest is the state of an object that does not change its position with time. Distance is the total length of the path travelled by an object. Displacement is the shortest straight-line distance from the starting point to the final point in a given direction. A scalar quantity has only magnitude, such as distance and speed. A vector quantity has both magnitude and direction, such as displacement and velocity.",
      },
      {
        name: "Speed and Velocity",
        content:
          "Speed is the distance travelled by an object in one unit of time. The formula for speed is distance divided by time, and its SI unit is metre per second. Velocity is the rate of change of displacement, so it has both magnitude and direction. Uniform velocity means that an object covers equal displacements in equal intervals of time. Average speed is the total distance travelled divided by the total time taken. A car travelling at 20 metres per second covers 100 metres in 5 seconds.",
      },
      {
        name: "Acceleration",
        content:
          "Acceleration is the rate of change of velocity with time. The formula for acceleration is change in velocity divided by time taken, and its SI unit is metre per second squared. Positive acceleration means that the velocity of an object is increasing. Retardation is negative acceleration, which means that the velocity of an object is decreasing. An object moving in a circle at constant speed is still accelerating because its direction keeps changing. The equations of motion relate initial velocity, final velocity, acceleration, time and displacement.",
      },
      {
        name: "Newton's Laws",
        content:
          "Newton's First Law states that an object remains at rest or moves with constant velocity unless an unbalanced force acts on it. The first law is also called the law of inertia. Inertia is the tendency of an object to resist any change in its state of rest or motion. Newton's Second Law states that the acceleration of an object is directly proportional to the net force and inversely proportional to its mass. The formula of the second law is force equals mass multiplied by acceleration. Newton's Third Law states that for every action there is an equal and opposite reaction. A rocket moves upward because it pushes hot gases downward, which is an example of the third law.",
      },
      {
        name: "Force and Work",
        content:
          "Force is a push or pull that can change the state of motion, speed or shape of an object. The SI unit of force is the newton. Friction is a force that opposes the relative motion between two surfaces in contact. Work is done when a force moves an object through a distance in the direction of the force. The formula for work is force multiplied by displacement, and its SI unit is the joule. No work is done if the object does not move, even when a large force is applied. Power is the rate of doing work, and its SI unit is the watt.",
      },
      {
        name: "Energy",
        content:
          "Energy is the ability to do work, and it is measured in joules. Kinetic energy is the energy possessed by an object due to its motion. The formula of kinetic energy is one half multiplied by mass and the square of velocity. Potential energy is the energy stored in an object because of its position or condition. Gravitational potential energy is calculated as mass multiplied by gravitational acceleration and height. The law of conservation of energy states that energy can neither be created nor destroyed but can only change from one form to another. A moving pendulum shows the conversion of potential energy into kinetic energy and back again.",
      },
      {
        name: "Kirchhoff's Laws",
        content:
          "Kirchhoff's Current Law states that the total current entering a junction is equal to the total current leaving the junction. The current law is based on the conservation of electric charge. Kirchhoff's Voltage Law states that the sum of all voltages around a closed loop in a circuit is equal to zero. The voltage law is based on the conservation of energy. A junction is a point in a circuit where three or more conductors meet. A loop is any closed path in an electric circuit. Kirchhoff's laws are used to analyse complex circuits that cannot be solved using simple series and parallel rules.",
      },
    ],
  },
];

/** Combine a sample's topics into one study text with "## Topic" headings. */
export function sampleText(sample: Sample, topicNames?: string[]): string {
  const topics = topicNames?.length ? sample.topics.filter((t) => topicNames.includes(t.name)) : sample.topics;
  return topics.map((t) => `## ${t.name}\n${t.content}`).join("\n\n");
}

/**
 * Look for built-in sample content that matches a subject / topic list.
 * Used by the offline engine when the user typed only topic names.
 */
export function findSampleContent(subject = "", topics = ""): string | null {
  const subj = subject.trim().toLowerCase();
  const tops = topics
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const sample = SAMPLES.find((s) => subj && (s.subject.toLowerCase().includes(subj) || subj.includes(s.subject.toLowerCase())));
  const pool = sample ? [sample] : SAMPLES;

  const matched: { name: string; content: string }[] = [];
  for (const s of pool) {
    for (const t of s.topics) {
      const n = t.name.toLowerCase();
      if (tops.some((x) => n.includes(x) || x.includes(n))) matched.push(t);
    }
  }
  if (matched.length) return matched.map((t) => `## ${t.name}\n${t.content}`).join("\n\n");
  if (sample && tops.length === 0) return sampleText(sample);
  return null;
}
