# Robotics Software Engineering (tentative plan)

A plan for the second course. Every part of it can change except the
name.

## What the course is

An introduction to the software tools a robotics engineer uses every day,
taught by using them on one robot. It is not a survey of robotics concepts.
A student who finishes it can take a simulated mobile robot from a container
image to driving itself across a room, and can find out what went wrong when
it does not.

- One job runs through the whole course: a simulated differential-drive
  robot with a lidar and a camera, which by the end plans a path and
  follows it.
- Week 1 is two presentations: what a robot is, and the basics of the
  working environment. After that, a tool is taught in the session the
  job first needs it.
- It is for undergraduates at Georgia Tech. It assumes basic programming
  experience and no more. A student who lacks some background is expected
  to get up to speed with an AI system.
- There is no lab. The class meets for its two sessions a week, and the
  grade is a paper quiz in each (see "How it is graded").
- The course is 15 weeks, the length of a semester. A week is two class
  sessions of 1 hour 15 minutes, so there are 30 sessions.
- It covers a lot of ground. A subject gets the sessions it needs to be
  usable and no more.
- The course's definition of a robot: a collection of services with
  different jobs. The first session gives it, and every later lesson adds a
  service or a way to look at one.
- The student's robot moves in week 2.
- A lesson starts from a problem and builds up to the tool: the plain way
  first, where it breaks, the options that exist, then the one the course
  uses and what it costs. A lesson that only shows how to use a tool is
  wrong.
- Simulator fidelity is a core lesson: what a simulator is trusted for, and
  when it is good enough.

## Schedule

| Week | Session a | Session b |
|---|---|---|
| 1. The system | What is a robot | The basics |
| 2. Connecting the services | Connecting the services | ROS 2: what it is made of |
| 3. Conversations and frames | ROS 2: the shapes of a conversation | Frames: agreeing on where things are |
| 4. Simulation | What is simulated, and to test what | Choosing a simulator |
| 5. Control | From a command to a path | Comparing controllers |
| 6. Vision | A first detection | Comparing detectors |
| 7. Planning | A first plan | Comparing planners |
| 8. Orchestrating tasks | State machines | Nav2 and behavior trees |
| 9. SLAM | Where is the robot | Choosing a SLAM system |
| 10. Trusting the simulation | When the simulation is good enough | The model is the variable |
| 11. Shipping it | Recording, debugging, and testing by replay | Open |
| 12. Reinforcement learning | Train it and race your controller | Break it, then ship it |
| 13. Learned policies | Imitation: from recordings to a policy | A policy is a service |
| 14. Language models and world models | A language model as the task service | World models as simulators |
| 15. Tradeoffs | Tradeoffs | Open |

The detail follows: each week is a heading and each session a subheading.
A session lists what is shown in class and the tools it covers, then
anything worked out so far. What is shown is run by the instructor. A few
sessions also give the same code to students to try, and which ones has
not been chosen.

- **Two open sessions** (11b and 15b) are kept open for flexibility. The course
  has no project.
- Week 11 is the first to move or be cancelled (when the semester has a
  break week).
- Weeks 12 to 15 take one piece of the student's own robot at a time,
  swap it for a learned one, and compare the two.
- The connection between the simulator and ROS 2 is supplied by the
  course and is not a lesson. Weeks 2 to 4 use a small Python one, and
  from week 5 the course uses the official bridge.

### Week 1: The system

#### 1a. What is a robot

- **In class:** sees a real robot, the Mars helicopter Ingenuity, as a
  collection of services with different jobs, and sees what happened on
  the flight where one interface carried wrong data.
- **Tools:** none. Nothing is installed.

"What is a robot", answered from this course's point of view: a robot is a
collection of services, each with different jobs (one reads a sensor, one
estimates where the robot is, one plans, one drives the motors). Building
its software means three kinds of decisions: what the services are, what
passes between them, and how each one is implemented.

The session is a lesson in its own right. It is not a tour of the
semester: the course overview and the first day's logistics are the
instructor's own and are not part of the course's files.

- **The reading** compares two open source stacks (PX4 and Autoware) job
  by job, shows a good interface against a leaky one in code, and then
  shows the course's robot: a recorded run and the diagram of its services.
- **The practice problems** are four: draw the interfaces of a robot arm,
  say what a speed message leaves out, predict what the robot does when
  its controller stops, and find the service at fault from a symptom.
- **The deck** is one class of 75 minutes on other cases. Ingenuity
  carries most of it, with Mars Climate Orbiter for a second interface
  fault and the race car Stanley for a robot divided another way.

#### 1b. The basics

- **In class:** watches a presentation of the working environment from the
  ground up, as basic as a first tutorial in each subject. It assumes
  nothing.
- **Tools:** Linux, the shell, git, tmux, Neovim, C++.

The subjects:

- **How a Linux system is laid out:** the directory tree, users and
  permissions, processes, environment variables, and where software is
  installed.
- **The command line:** moving around, reading files, pipes, finding a
  process, reading a log.
- **Git:** clone, branch, commit, push, and reading a diff.
- **tmux and Neovim.** The session takes a position: these are the better
  tools for this work, and it says why. A robot's computer has no screen
  and is reached over SSH, often on a poor network. tmux keeps a session
  alive when the connection drops and holds the many terminals a robot
  needs. Neovim runs anywhere a terminal does (on the robot, in a
  container, on a cluster) with nothing to install on the far side.
- **A C++ primer:** enough to read the nodes of week 2: types, references
  and pointers, classes, headers and source files, and what the compiler
  and linker each do.

Six subjects in 75 minutes is about ten minutes each, so the session
shows each one and leaves the practice to a handout.

### Week 2: Connecting the services

#### 2a. Connecting the services

- **In class:** sends a lidar scan from one program to another four ways (a
  raw socket, MQTT, Zenoh, ROS 2) and compares what each gives and costs.
- **Tools:** sockets, serialization, MQTT, Zenoh, DDS, ROS 2.

The question of the session: the robot is a collection of services, so how does
data get from one to another? ROS 2 is the last third of the answer, not
the start.

1. **One program.** The lidar reader calls the wall-stop function. Why this
   does not last: two languages, two rates, two authors, and one crash
   takes down everything.
2. **Two programs on one computer.** A pipe, a socket, shared memory. Bytes
   arrive, so the two sides need to agree on what the bytes mean: a message
   definition and a wire format.
3. **Connecting a sensor.** A sensor arrives on a bus (serial, USB, CAN,
   Ethernet). A driver is the service that turns the bus into messages.
4. **Many readers.** Three services want the scan. One connection per pair
   does not scale, so data is published to a name and read by whoever
   subscribes. How a reader finds a writer: a list written by hand, a
   broker in the middle, or discovery on the network.
5. **Several computers.** A network adds delay and loss. A late camera
   image is useless and a stop command must arrive, so delivery has
   settings: reliable or fresh, how much to keep, how long to wait.
6. **Middleware.** The name for the layer that does all of the above:
   naming, discovery, the wire format, transport, and delivery settings.
7. **The options, on the same criteria.** MQTT (a broker, built for many
   small devices), Zenoh (no broker needed, works across networks), DDS
   (no broker, many delivery settings, discovery by multicast), with
   ZeroMQ and gRPC named as a socket library and a call library.
8. **ROS 2.** Not a middleware: a layer over one (DDS or Zenoh), plus
   shared message types, client libraries, a build system, recordings,
   and a large set of existing services (drivers, Nav2).
9. **What its design gains and costs.** Gains: the existing services,
   standard messages, tools that can look at any topic, any language, and
   a crash stays in one process. Costs: discovery that fails on some
   networks, many delivery settings to get wrong, copies of large
   messages between processes, a build system to learn, timing that is
   not exact, and a new release every year. When a team does not use it:
   a tight control loop on a microcontroller, or one fast process.

The comparison in step 7 has not been checked against current releases.

#### 2b. ROS 2: what it is made of

- **In class:** pulls the course container, starts the robot, and writes a
  first node that stops it before a wall. Sees which layer does what: the
  middleware, the message types, the client library, the build.
- **Tools:** topics, C++ and Python side by side, colcon.

### Week 3: Conversations and frames

#### 3a. ROS 2: the shapes of a conversation

- **In class:** decides for each exchange in the robot whether it is a stream,
  a question, or a long task, then builds one of each and starts them
  together.
- **Tools:** topics, services, actions, parameters, quality of service,
  launch.

#### 3b. Frames: agreeing on where things are

- **In class:** tries to use a lidar reading in another service without a
  shared frame, then with one. Meets a robot whose lidar is mounted
  backward, which is the bug hunted in session 11a.
- **Tools:** tf2, URDF, Rerun's 3D view.

### Week 4: Simulation

An engineer cannot test everything on the real robot, or with the real
hardware in the loop, so most decisions rest on a simulation that is known
to be wrong in some ways. The week is about choosing what to simulate, how
well, and in what, for the question being asked.

#### 4a. What is simulated, and to test what

- **In class:** writes a simulator of the robot by hand (a motion model and a
  ray-cast lidar, about a page of code), runs the wall-stop node against
  it, then runs the same node in MuJoCo and finds what the hand-made one
  left out.
- **Tools:** a hand-made simulator, MuJoCo.

The session starts from the question a test is meant to answer and builds
up the levels of fidelity, each with what it can and cannot answer:

1. **No simulator.** Logic tested on made-up inputs. Answers: does the
   state machine take the right branch.
2. **A motion model made by hand.** The robot is a point that moves as
   commanded. Answers: does the planner's path get followed. Leaves out
   slip, inertia, and delay.
3. **A physics engine.** Bodies, contact, friction, motors. Answers: does
   the controller hold up when the wheels slip.
4. **Rendered sensors.** Cameras and lidar with lighting and materials.
   Answers: does perception work on what the robot would see.
5. **Software in the loop.** The robot's real software, unchanged, against
   the simulator.
6. **Hardware in the loop.** The real computer or the real motor
   controller, against the simulator. Answers: timing and interfaces.
7. **The robot.**

For each part of the robot the same question is asked: how real does this
part need to be for this test.

- **Sensors:** a perfect reading, a reading with noise, dropped readings
  and delay, or a rendered image.
- **Actuators:** the commanded speed is the speed, or a motor with limits
  and lag.
- **The world:** a flat floor and boxes, or a scanned room.
- **Time:** as fast as possible, real time, or stepped in lockstep with
  the software.

When to make a simulator by hand: the question needs only a motion model,
thousands of runs are wanted, or the test has to be exactly repeatable.
When not to: contact, friction, or a rendered sensor decides the answer.

#### 4b. Choosing a simulator

- **In class:** reads the same robot's model in two formats, runs one test in
  two simulators, and writes down which simulator to use for three stated
  jobs and why.
- **Tools:** MuJoCo, Gazebo, Isaac Sim (shown by the instructor), URDF and
  MJCF.

What a physics engine does on each step: finds contacts, solves for the
forces that keep bodies apart and wheels from sliding, and moves time
forward by one step. Where engines differ: how contact and friction are
approximated, how large a step stays stable, and whether two runs give the
same result.

The simulators are compared on the same criteria:

- Physics: contact, friction, wheels, and what is approximated.
- Sensors: lidar, cameras, depth, and how real the images are.
- Speed: against real time, and how many copies run at once.
- What it needs: a laptop, or a particular graphics card.
- How the robot is described (URDF, MJCF, USD), and what is lost in
  converting between them.
- How it connects to ROS 2, and how much of the community's material
  assumes it.
- Whether a run is repeatable.
- License and cost.

The ones compared: MuJoCo, Gazebo, and Isaac Sim, with Webots, Drake, and
the newer engines built for training (Newton, Genesis) named. The course
uses MuJoCo and says what that costs.

### Week 5: Control

#### 5a. From a command to a path

- **In class:** moves the robot onto the official bridge, closes a loop on
  heading, and follows a path drawn by hand. Sees where a simple loop
  breaks: corners, speed limits, a late command.
- **Tools:** ros2_control, `mujoco_ros2_control`, PID, pure pursuit.

#### 5b. Comparing controllers

- **In class:** runs the same path under a geometric follower, a model
  predictive controller, and a sampling controller, and compares tracking
  error, compute time, and what each does at its limits.
- **Tools:** pure pursuit, LQR, MPC (CasADi with acados or OSQP), MPPI,
  Nav2's controllers.

The session starts from where the simple loop of 5a breaks, and builds up
through the controllers an engineer chooses between. One path, with a
tight corner and a speed limit, is run under each. It compares controllers
the way session 7b compares planners.

- A geometric follower (pure pursuit): no model, one number to tune, cuts
  corners.
- A linear controller from a model (LQR): tuned by weights, blind to
  limits.
- Model predictive control: plans a short way ahead on every step and
  respects limits, at the cost of a solver and a model that has to be
  right.
- A sampling controller (MPPI): tries many rollouts and needs no
  gradient. It is Nav2's default controller.
- A learned policy, named and not run.

The libraries: CasADi to write the problem, acados or OSQP to solve it,
`python-control` for the linear case, and Nav2's controller plugins as the
packaged versions. None of these has been researched for this course.

### Week 6: Vision

Vision follows the shape of control and planning: one task done the plain
way, then the same task under every method an engineer chooses between.
The task for both sessions: find a named object with the robot's camera
and report where it is in the map.

The camera is rendered live in the container, with no graphics card, at
320 by 240 and 10 frames a second. Recordings from the same simulator are
the fallback. The heavier models are shown from the instructor's machine
or from a recording, because they do not run on a laptop without a
graphics card.

#### 6a. A first detection

- **In class:** finds a red box in the camera image by its color, then turns
  the pixel into a position in the robot's frames with the camera model
  and a depth image. Sees where it breaks: the lighting changes, or a
  second red thing appears.
- **Tools:** image topics, OpenCV, `cv_bridge`, the camera model and
  calibration, a depth image, tf2.

The session has two halves. Finding the object in the image is the part
that every method of 6b replaces. Turning a pixel into a position (the
camera model, calibration, depth, and the camera's frame) is the part
they all keep.

#### 6b. Comparing detectors

- **In class:** runs the same task on the same scenes under each kind of
  detector, and compares them.
- **Tools:** `apriltag_ros`, Open3D, ONNX Runtime with RF-DETR and YOLO,
  Grounding DINO, a vision-language model, `vision_msgs`.

The detectors, built up from the color threshold of 6a:

- **A tag on the object:** exact and cheap, and the object has to carry a
  tag.
- **Clustering the depth points:** no learning and no color, finds any
  object standing on the floor, and cannot say what it is.
- **A fixed-class detector:** fast on a laptop, and knows only the classes
  it was trained on.
- **An open-vocabulary detector:** takes the object's name as text, at
  about a frame a second without a graphics card.
- **A vision-language model:** takes a sentence and returns a point,
  slowest of all, and can be wrong with confidence.

The criteria: how often it finds the object, the error in the reported
position, frames a second, the hardware it needs, whether it needs
training data, its license, and what a change of lighting or camera
position does to it. The license is a real criterion here: the best-known
detector is under AGPL or a paid license, and others are permissive.

Finding where the robot is from a camera is in session 9b beside the
lidar systems. A vision-language model returns as a service in 14a.

### Week 7: Planning

#### 7a. A first plan

- **In class:** plans a path through a map with one planner, and looks at its
  search tree.
- **Tools:** OMPL: state spaces, validity checking.

#### 7b. Comparing planners

- **In class:** runs several OMPL planners (RRT, RRT-Connect, RRT*, PRM, BIT*)
  on the same maps and compares time, path length, and how often each
  succeeds.
- **Tools:** OMPL's planners and benchmarking.

### Week 8: Orchestrating tasks

The robot has services that sense, plan, and move. Something has to decide
which runs when: that is orchestrating its tasks. The week builds one way
by hand, then looks at the packaged ways, and asks which a team should own.

#### 8a. State machines

- **In class:** writes a basic state machine that runs the robot's task from
  start to finish with the student's own planner, follower, and wall stop:
  wait, plan, follow, stop for an obstacle, plan again.
- **Tools:** a hand-written state machine.

This is the first session where everything built so far runs together.

#### 8b. Nav2 and behavior trees

- **In class:** hands the same task to Nav2, finds the student's own pieces
  inside it, and reads the behavior tree that orchestrates them. Then
  decides, for three stated robots, which parts to take from a library and
  which to write.
- **Tools:** Nav2 and its behavior tree, with the other options named
  (state machine libraries, behavior tree libraries).

Nav2 is one way to orchestrate a robot's tasks from start to finish. The
session's point is the choice it stands for. An external library brings
years of other people's testing, and a team that adopts it also adopts its
structure, its settings, and its release schedule. The logic that decides
what the robot does is the part of the robot that is the team's own, so a
team does not always want it to live in someone else's library. The
session gives the gains and costs on both sides and does not pick one.

### Week 9: SLAM

#### 9a. Where is the robot

- **In class:** drives a loop and watches the odometry estimate drift from the
  true pose, corrects it by localizing in a given map, then builds a map
  with no map to start from.
- **Tools:** odometry, AMCL, slam_toolbox.

The session builds up to the SLAM problem:

1. **Odometry alone.** Count wheel turns and add them up. The estimate
   drifts away from the true pose.
2. **Why it drifts.** Every step has a small error and the errors add.
   Slip is worse on turns.
3. **Correcting against a map.** With a map, each lidar scan says where
   the robot can and cannot be. This is localization, and the estimate
   snaps back.
4. **No map.** The robot has to build a map while using it to locate
   itself. Each needs the other, which is the SLAM problem.
5. **How SLAM gets out of that loop.** Match each scan to the last one,
   keep a graph of poses, and when the robot recognizes a place it has
   been, pull the whole graph straight (loop closure).

#### 9b. Choosing a SLAM system

- **In class:** builds a map with one system, breaks it on purpose in a
  corridor with no features, and compares it with a recording of a second
  system.
- **Tools:** slam_toolbox, with the others shown from recordings.

The systems are compared on the same criteria: the sensor (2D lidar, 3D
lidar, a camera, a camera with an inertial sensor), whether it is a filter
or a graph, the computing it needs, the kind of map it produces, and how
it fails.

- For 2D lidar: slam_toolbox and Cartographer.
- For 3D lidar with an inertial sensor: FAST-LIO and its relatives.
- For cameras: RTAB-Map, ORB-SLAM3, and cuVSLAM.

How SLAM fails: long corridors, glass, moving people, and a wrong loop
closure that bends the whole map.

Not yet checked: how well slam_toolbox runs on the MuJoCo robot, and
which of these systems are maintained for Jazzy.

### Week 10: Trusting the simulation

#### 10a. When the simulation is good enough

- **In class:** runs one test of the robot under changed physics and sensors
  (time step, friction, lidar noise, delay), and says which results hold.
- **Tools:** MuJoCo's solver settings.

Week 4 gave the levels of fidelity. This session comes late so the
student has a controller, a planner, and a localizer to test, and asks
the question of them: does the conclusion change when the uncertain parts
of the simulation are varied over their plausible range. A result that
holds can be trusted from simulation. A result that flips needs a better
simulator or the robot.

#### 10b. The model is the variable

- **In class:** runs the MPPI of 5b through three models: the hand-written
  one, the MuJoCo simulator, and a small network fit to logged runs.
  Plots how the learned model's error grows with the prediction horizon,
  and what happens outside the speeds it was trained on.
- **Tools:** MPPI, MuJoCo's rollout, a small neural network.

Every method in the course picks actions by predicting what happens next.
Three questions separate them: is the model written by hand or learned,
is the search done on the robot at run time or earlier in training, and
does the search follow gradients or try samples.

| Method | Model | When it searches | How |
|---|---|---|---|
| A sampling planner (week 7) | Written | Once | Samples |
| Model predictive control (5b) | Written | Every step | Gradients |
| MPPI (5b) | Anything, including the simulator | Every step | Samples |
| Reinforcement learning | The simulator | Ahead of time; the answer is stored in a network | Samples |
| Imitation learning | None | Ahead of time, from demonstrations | Copies |
| A world model | Learned | It is the model, not the search | |

A learned model inside MPPI is a world model in its plainest form. This
session gives the table that weeks 12 to 15 fill in.

### Week 11: Shipping it

#### 11a. Recording, debugging, and testing by replay

- **In class:** records a run of the robot with the backward lidar, opens it
  in Rerun, and finds the bug. Then replays the recording into one node at
  a time with a launch file, and checks that node's output.
- **Tools:** bag files, Rerun, gdb, bag replay, launch files.

The session opens with debugging, because a recording is the tool for
both. A system of many services cannot be paused and stepped through like
one program, so the options are compared: logs, a recording of everything
the services published, and a debugger attached to one process. It covers
what to record, how to scrub a recording to the moment it went wrong, and
the three clocks that get mixed up (when a message was made, when it
arrived, and the simulator's time).

The session's angle is that the usual unit-testing approach does not carry
over to a robot, and it says why before it offers anything else.

- A unit test checks one function with inputs the author made up. A robot
  fails in the behavior of many nodes together, over time, on inputs nobody
  thought to write down.
- Nobody can state the right answer exactly. Two correct runs differ, so a
  test that compares against one exact value fails for no reason, and a
  test loose enough to pass says little.
- Many things change at once: the code, the simulator, the timing, the
  world. A failed test does not say which one changed.
- A large suite of small tests can pass while the robot drives into a wall.
  Coverage counts the tests, not what they show.
- Unit tests still suit pure math (a transform, an odometry update). The
  session says so in a sentence and does not spend time on them.

Its one idea in response: record the robot once, replay that recording into
one node at a time, and check that node's output.

- A recording fixes the sensors, the timing, and the world, so the only
  thing that differs between two runs is the code.
- A launch file plays the recording, starts only the node under test, and
  records what it publishes.
- The output is compared with a saved good output within a tolerance, or
  against a bound.
- A run where the robot did something wrong becomes a permanent test.
- The limit: a recording does not react. Replay tests a node that only
  listens (odometry, localization, mapping). A controller or a planner
  needs the simulator in the loop, which is week 4 and session 10a.

The recordings come from the simulator. The session teaches the idea, which
is the same with recordings from a real robot.

The session ends with where the replays run: in the course container, on
every push, with a failed replay's output recording kept to open in Rerun.
This takes a few minutes and is not a session of its own.

#### 11b. Open

### Week 12: Reinforcement learning

Everything so far used a model that someone wrote, and searched it at run
time. Reinforcement learning does the search ahead of time: it runs the
simulator millions of times and stores the answer in a network that is
cheap to run on the robot. It wins where the model is too hard to write
or too slow to search (legs, hands, racing drones). It loses where the
model is easy, which is this robot, so the week is an honest comparison.

#### 12a. Train it and race your controller

- **In class:** trains a policy for the robot in about two minutes, then
  scores it against the student's own MPPI on the same seeded rooms:
  success, collisions, time, and compute per step. Changes one term of the
  reward, retrains, and watches the behavior change.
- **Tools:** Gymnasium, Stable-Baselines3 (PPO), MuJoCo.

Measured on a laptop: the policy reaches 90% success in 21 seconds of
training in a room with three pillars and levels off near 95%. It never
reaches 100% and cannot say why it crashed, which is the point to draw
out.

#### 12b. Break it, then ship it

- **In class:** runs the policy under delay, wheel slip, and lidar noise;
  retrains with those randomized and compares. Exports the policy and runs
  it as a service behind a speed clamp and the wall stop, checked with the
  replay tests of week 11.
- **Tools:** domain randomization, ONNX, ONNX Runtime, a ROS 2 node.

This is where the simulation questions of weeks 4 and 10 come back: a
policy trained in simulation works on the robot only when the robot lies
inside the range the simulation was varied over. The pipeline used on
real robots (thousands of copies on a graphics card, a teacher and a
student, a fixed-rate loop on the robot) is described and not run.

### Week 13: Learned policies

#### 13a. Imitation: from recordings to a policy

- **In class:** drives the robot, turns the recordings into a dataset, and
  trains a policy that copies the driving. Finds where it fails: the
  states the demonstrations never visited.
- **Tools:** bag files, the LeRobot dataset format, a small behavior
  cloning policy.

Imitation needs no reward and no simulator, and it is capped by the
demonstrator. Reinforcement learning needs a reward and millions of
trials. The two are now layered in practice, and students confuse them,
so the session sets them side by side.

#### 13b. A policy is a service

- **In class:** runs a small pretrained action model as a server with a client
  stepping a prepared MuJoCo task. Varies the chunk length and an injected
  delay, then shifts the camera and watches success drop.
- **Tools:** LeRobot's policy server, a small action model (SmolVLA).

An action model takes images, an instruction, and the robot's state, and
returns a chunk of about 50 future actions. From the course's point of
view it is one more service, with an interface, a rate, and a latency
budget. The model runs on the student's own machine and not in the
container, and this has not been tried on an 8 GB laptop.

### Week 14: Language models and world models

#### 14a. A language model as the task service

- **In class:** sends the camera image to a vision-language model, gets back a
  point for a named object, turns it into a goal with depth and the
  transform tree, and lets the classical stack drive there. Measures the
  delay and the wrong picks over ten trials.
- **Tools:** a vision-language model (a free hosted one, or a small local
  one), Nav2.

A vision-language model returns text or points and never moves a motor.
The working design for a wheeled robot is a hybrid: the model proposes
the goal, and the classical stack guarantees the motion. This session
builds on 6b.

#### 14b. World models as simulators

- **In class:** ranks three controllers in MuJoCo and in the learned model of
  session 10b, and checks whether the two rankings agree. Reads the claims
  made for video world models against the fidelity questions of week 4.
- **Tools:** the learned model of 10b, MuJoCo.

"World model" is used for five things: a learned dynamics model for
planning, a model that predicts in a representation space, a video
generator used as a simulator, a world model inside a policy, and the
classical map with a physics model that the student has had since week 9.
All of them are learned simulators, so the same questions apply: fidelity
for what decision, over what horizon, checked against what truth. The
video models are shown and not run.

### Week 15: Tradeoffs

#### 15a. Tradeoffs

- **In class:** follows the instructor through several robots in quick
  succession, and for each one says which choice from the course fits and
  which does not, with the reason.
- **Tools:** none new.

The session's point: no tool is the answer. The same choice that is right
for one robot is wrong for the next, so an engineer does not get attached
to one and evaluates every time.

The instructor goes through use cases rapid-fire (such as a warehouse
cart, a sidewalk delivery robot, a drone, a home robot, a legged robot on
rough ground). For each, the choices the course compared are made again
on the same criteria: the middleware, the simulator and its level of
fidelity, the controller, the detector, the planner, how tasks are
orchestrated, the SLAM system, and which pieces are learned and which are
written. What works for one case and not for another is said out loud.

It returns to the system diagram of session 1a. In the cases where a
learned policy fits, the diagram shows what stays around it: frames,
state estimation, limits, simulation, recordings, and replay.

#### 15b. Open

## How it is graded

A short quiz on paper in every class is the grade. There are no graded
coding projects, because a project can be done by an AI system and then
shows nothing about the student.

- Attendance is 33% of the grade and the quiz scores are 67%. Handing in
  the quiz is the attendance for that class, whatever the score.

- A quiz is on the concept, not on the course's example code. Its main
  question describes a robot in two sentences and asks the student to
  choose between two options and give the reason.
- Quizzes are never published, and each semester's are written new: the
  concept stays and the case changes.
- The slides stay posted, so they hold nothing that gives a quiz away: no
  task callouts and no quiz previews. A task for the room is said aloud.
- The published practice problems teach the kind of question. A quiz is
  never one of them with the numbers changed.
- 4 absences and the lowest 4 quiz scores are dropped, which covers
  ordinary absences.

## Code

The course teaches concepts and judgment, and too much code buries them.

- Only some sessions have code to try: the ones where running it is the
  best way to see the idea. It is small, ungraded, and not collected.
- Nothing in the course depends on remembering how an example is written.

## Picks

- The robot is simulated only: a TurtleBot3 Burger model in MuJoCo.
- ROS 2 Jazzy, in one course container. The container is built first,
  since every session with code depends on it.
- Rerun is the viewer. RViz is used in the Nav2 and SLAM sessions, where a
  goal or a starting pose is set by hand.

## What it runs on

The course works on a basic laptop, whatever its operating system.

- All example code runs in the course container under Docker, built for
  both Intel and ARM processors. Nothing is installed on the laptop but
  Docker and a browser.
- No example needs a graphics card by default. Cameras are rendered on
  the processor (measured at 25 frames a second at 640 by 480 on a Mac
  laptop), and the 3D view opens in the browser.
- An example that is better with a graphics card uses one where it finds
  one, and still runs without.
- What cannot run on a processor (Isaac Sim, the large models) is shown by
  the instructor. A student with a graphics card may run it, and nothing
  graded depends on it.
- Not yet tried: a laptop with 8 GB of memory, and Windows.
- Left out: fine-tuning large models, and manipulation.

## Building it

The schedule is set. Each module's slides, reading, practice problems, and
example code are made when its turn comes, and nothing is written ahead.
The appendix holds what the research found that building will need.

### Research for a session

`docs/NEW-LESSON.md` gives the order of work. For this course the research
has two sides, and a session needs both.

The textbook side, from the standard texts for the topic (Probabilistic
Robotics, Planning Algorithms, Modern Robotics, Introduction to Autonomous
Mobile Robots, Underactuated Robotics, and the like):

- How the texts order the idea, and what they treat as essential.
- The standard names and symbols, so a student can read the texts later.
- The assumptions and limits a text states and a tutorial leaves out.

The applied side:

- The options in use today and why people switched between them, from
  issue trackers, forums, talks, and company engineering posts.
- Each option installed and run on the session's task in the course
  container, with the criteria filled in from those runs. A claim that was
  not run is marked as not run.
- Where beginners go wrong, which gives the wrong choices for the votes.
- A real robot or product that made this choice, with its source.

The applied side decides the order of the session and its example. The
textbook side checks it: the idea is stated correctly, under its standard
name, with its limits, and nothing a text treats as essential is missing
without a reason. The reading ends by pointing to the chapter that goes
deeper.

## What carries over from Probability 1

Probability 1's three lessons are the model for how much a module says and
how it shows it. `docs/NEW-LESSON.md` gives the order of work. What
follows is what those lessons do that a module here has to do in its own
terms. It is not their shape to copy.

The reading:

- **It is short.** A probability lesson is 100 to 160 lines. The idea is
  stated in two sentences, the example is given with its numbers, and the
  question is asked, all before the first heading.
- **One example runs through it.** Here that is the course's one robot and
  one job. In a comparison session it is one task on the same scenes, so
  only the method changes.
- **The thing comes before its name.** The probability lessons count 1000
  parts, then write the formula, then give the general rule, then name it.
  Here: the plain way, where it breaks, the fix built by hand, and then
  the tool's name for it.
- **Each section opens with what is still missing**, so the next idea is
  needed.
- **A surprise is stated in numbers.** "Machine 3 is defective 3 times as
  often and half as likely to be the cause." Here: milliseconds, percent
  of runs, lines of configuration, frames a second.
- **Depth goes in the practice problems.** Each lesson has five or six,
  and each worked solution is in named steps and ends by comparing.

The figures:

- **A figure carries the argument.** The text says how to read it in one
  sentence and then points at it. A figure that restates the text is cut.
- **It plays through steps and rests on the result**, with the real
  numbers on the canvas, one accent color, and a caption that says what
  each part is.
- **One drawing is reused with different settings.** Here the natural one
  is the same scene under several methods, side by side.
- **A figure here plays a recorded run** of the real simulator, so the
  picture and the code agree. A hand-drawn imitation of a run is not used.
- **The system diagram of session 1a is the course's running picture.**
  Each module shows it with its own service marked.
- Code is a plain block with its real output, with Python beside C++.
  A figure is used only where it shows what a code block cannot.

The deck:

- **It uses a different case from the reading**, so the reading is a
  second pass. A real robot or product, with its source in the notes, in
  place of the course's robot.
- **A vote comes before the answer and is left open** until the drawing
  settles it. The wrong choices are the mistakes people make, and the
  notes say which one is popular and why.
- **One thing on a slide**, built one key press at a time, and the result
  in one sentence on a slide of its own.

What changes for this course:

- A deck has no task callouts, since slides stay posted and a quiz must
  not be guessable. The votes stay.
- A deck's notes are in its public source file, so nothing about a quiz
  goes in the notes either.
- A practice problem here is a case to reason about, not a number to
  compute, and it is done on paper with no code to run. Session 1a has the
  four kinds: draw the arrows between a robot's services, say what an
  interface leaves out, predict what the robot does when one service
  stops, and find the service at fault from what went wrong.
- A solution with no single right answer gives one good answer, the check
  that any good answer passes, and the mistake made most often.
- A problem that predicts a run is settled by a recording of that run on
  the course's robot, with the fault put in, shown in the solution.
- Notebooks are not used. A reader who wants to try a fault runs it in the
  course's container.

## Appendix: notes for building

Found by reading or by measuring on an Apple Silicon laptop, and not
rechecked since.

The container:

- Base image `ros:jazzy-ros-base`, which runs on Intel and ARM. Jazzy is
  the release that Nav2 and the MuJoCo bridge both support.
- A container cannot open a 3D window on macOS. MuJoCo runs with no
  window and the view goes to Rerun over one port. RViz needs a desktop
  in the browser (noVNC) inside the image.
- Docker's default shared memory is too small for image topics.
- GitHub Codespaces runs the same container, as the fallback.

Pins, because these change often:

- Rerun, one version a term. It opens MCAP recordings, has no official
  live bridge to ROS 2 (the course supplies one, about 200 lines), and
  cannot set a goal or a starting pose.
- `mujoco_ros2_control`, the one maintained MuJoCo bridge. It is at
  version 0.1 and does not yet support MuJoCo 4. `bcr_bot` is a working
  reference with slam_toolbox and Nav2 on it.
- NumPy and OpenCV, since a newer one from pip breaks `cv_bridge`.
- OMPL 2.0 from pip (`pip install ompl`), since Jazzy packages 1.7. No
  Nav2 plugin exposes OMPL's planners, so the planning week is plain
  Python.

Pitfalls to teach or to avoid:

- A reliable subscriber gets nothing from a best-effort camera.
- MuJoCo's camera looks along -Z and the ROS optical frame along +Z, so
  the camera needs an optical frame turned 180 degrees about X.
- The TurtleBot3 URDF has no `ros2_control` block (about 20 lines).
- Nav2's default configuration is 604 lines, so a cut-down file is given.
  Nav2 runs without Gazebo and can take the true pose from the simulator.
- MuJoCo repeats exactly only within one version on one processor type,
  so replay tests use tolerances.
- The best-known detector (Ultralytics YOLO) is AGPL or paid. RF-DETR is
  Apache-licensed. Models run in the container through ONNX Runtime on
  the processor.
- acados has no pip package and its default build failed on ARM. CasADi
  and OSQP install with pip.
- A small action model is fast on a Mac only outside Docker.

Measured, with no graphics card:

| What | Result |
|---|---|
| Camera, 640 by 480 color | 25 frames a second, 100 with shadows off |
| Camera, 320 by 240 color | 35 frames a second, 260 with shadows off |
| Lidar scan, 360 rays | 0.4 ms |
| MPPI in NumPy, 1000 samples over 56 steps | 3.4 ms |
| MuJoCo as the model inside MPPI | About a million steps a second on 10 threads |
| Tracking problem, one solve | CasADi with IPOPT 1.4 ms, OSQP 0.075 ms |
| PPO policy for the robot, three pillars | 90% success after 21 s of training, levels off near 95% |

Not yet tried:

- A laptop with 8 GB of memory, and Windows.
- slam_toolbox and Nav2 on the course's own MuJoCo robot.
- A pretrained detector on MuJoCo's rendered images.
- Sessions 13a, 13b, and 14a.
