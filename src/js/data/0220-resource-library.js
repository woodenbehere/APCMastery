/* The resource library: courses, books, papers, software, vendors, standards and communities */
// Library of online resources
const R = (id, title, by, type, url, doms, note) => ({ id, title, by, type, url, doms, note });
const RES = [
  // Courses / free online
  R(
    'controlguru',
    'Practical Process Control (Control Guru)',
    'Doug Cooper',
    'course',
    'https://controlguru.com/',
    ['pid', 'dyn', 'arc'],
    'Free e-book style site: FOPDT, tuning, cascade, feedforward, MPC intro.'
  ),
  R(
    'apm_pdc',
    'Process Dynamics & Control course',
    'APMonitor / BYU (Hedengren)',
    'course',
    'https://apmonitor.com/pdc/',
    ['dyn', 'pid', 'mpc'],
    'Free lectures, Python labs (TCLab), exams.'
  ),
  R(
    'apm_do',
    'Dynamic Optimization course',
    'APMonitor / BYU',
    'course',
    'https://apmonitor.com/do/',
    ['mpc', 'opt', 'sid'],
    'MPC, MHE, nonlinear programming with GEKKO.'
  ),
  R(
    'learncheme',
    'LearnChemE screencasts',
    'Univ. of Colorado Boulder',
    'video',
    'https://learncheme.com/',
    ['dyn', 'proc'],
    'Short screencasts on dynamics, control, separations.'
  ),
  R(
    'mit_ocw',
    'MIT OpenCourseWare — process control courses',
    'MIT',
    'course',
    'https://ocw.mit.edu/search/?q=process%20control',
    ['dyn', 'pid'],
    'Lecture notes and problem sets.'
  ),
  R(
    'brunton',
    'Control Bootcamp (YouTube)',
    'Steve Brunton',
    'video',
    yt('Steve Brunton Control Bootcamp'),
    ['dyn', 'pid', 'mpc'],
    'State space, LQR, Kalman filters, robustness.'
  ),
  R(
    'douglas',
    'Control Systems Lectures / MATLAB Tech Talks',
    'Brian Douglas',
    'video',
    yt('Brian Douglas control systems lectures'),
    ['dyn', 'pid'],
    'Intuitive frequency-response and PID explanations.'
  ),
  R(
    'mathworks_mpc_vid',
    'Understanding Model Predictive Control (video series)',
    'MathWorks',
    'video',
    yt('MATLAB Understanding Model Predictive Control'),
    ['mpc'],
    'Short visual introduction to MPC concepts.'
  ),
  R(
    'controlstation',
    'Control Station blog & training',
    'Control Station',
    'course',
    'https://controlstation.com/',
    ['pid', 'cpm'],
    'Loop tuning and performance monitoring articles.'
  ),
  R(
    'pacontrol',
    'PAControl.com tutorials',
    'PAControl',
    'course',
    'https://www.pacontrol.com/',
    ['pid', 'inst'],
    'Plain-language instrumentation and control tutorials.'
  ),
  R(
    'isa_training',
    'ISA training courses',
    'ISA',
    'course',
    'https://www.isa.org/training',
    ['pid', 'arc', 'inst'],
    'Instructor-led and online courses (paid).'
  ),
  R(
    'isa_cap',
    'ISA Certified Automation Professional (CAP)',
    'ISA',
    'cert',
    'https://www.isa.org/certification/cap',
    ['proj', 'pid', 'inst'],
    'Body of knowledge and certification.'
  ),
  // Books
  R(
    'seborg',
    'Process Dynamics and Control (4th ed.)',
    'Seborg, Edgar, Mellichamp, Doyle',
    'book',
    g('Seborg Process Dynamics and Control 4th edition'),
    ['dyn', 'pid', 'arc', 'mpc'],
    'The standard textbook.'
  ),
  R(
    'king',
    'Process Control: A Practical Approach (2nd ed.)',
    'Myke King',
    'book',
    g('Myke King Process Control A Practical Approach'),
    ['arc', 'mpc', 'inf', 'proj'],
    'The most APC-practitioner book available. Read cover to cover.'
  ),
  R(
    'shinskey',
    'Process Control Systems',
    'F. Greg Shinskey',
    'book',
    g('Shinskey Process Control Systems'),
    ['arc', 'proc'],
    'Classic on application-level control design.'
  ),
  R(
    'mcmillan_tuning',
    'Tuning and Control Loop Performance',
    'Gregory McMillan',
    'book',
    g('McMillan Tuning and Control Loop Performance'),
    ['pid', 'inst', 'arc'],
    'Deep practical tuning and valve wisdom.'
  ),
  R(
    'mcmillan_unleashed',
    'Advanced Control Unleashed',
    'McMillan & Weiner',
    'book',
    g('Advanced Control Unleashed McMillan'),
    ['proj', 'mpc'],
    'Plant performance management and APC benefits.'
  ),
  R(
    'astrom_pid',
    'Advanced PID Control',
    'Åström & Hägglund',
    'book',
    g('Astrom Hagglund Advanced PID Control ISA'),
    ['pid'],
    'Definitive PID theory and AMIGO tuning.'
  ),
  R(
    'fbs',
    'Feedback Systems (free online)',
    'Åström & Murray',
    'book',
    'https://fbswiki.org/',
    ['dyn', 'pid'],
    'Free textbook with frequency-domain foundations.'
  ),
  R(
    'skogestad_mvfc',
    'Multivariable Feedback Control',
    'Skogestad & Postlethwaite',
    'book',
    g('Skogestad Postlethwaite Multivariable Feedback Control'),
    ['arc', 'mpc', 'dyn'],
    'RGA, robustness, controllability.'
  ),
  R(
    'rawlings',
    'Model Predictive Control: Theory, Computation, and Design (free PDF)',
    'Rawlings, Mayne, Diehl',
    'book',
    'https://sites.engineering.ucsb.edu/~jbraw/mpc/',
    ['mpc'],
    'Rigorous, free from the authors.'
  ),
  R(
    'camacho',
    'Model Predictive Control',
    'Camacho & Bordons',
    'book',
    g('Camacho Bordons Model Predictive Control'),
    ['mpc'],
    'DMC/GPC formulations, very readable.'
  ),
  R(
    'maciejowski',
    'Predictive Control with Constraints',
    'J. Maciejowski',
    'book',
    g('Maciejowski Predictive Control with Constraints'),
    ['mpc'],
    'Clear constrained-MPC treatment.'
  ),
  R(
    'ljung',
    'System Identification: Theory for the User',
    'Lennart Ljung',
    'book',
    g('Ljung System Identification Theory for the User'),
    ['sid'],
    'The SysID reference.'
  ),
  R(
    'zhu_book',
    'Multivariable System Identification for Process Control',
    'Yucai Zhu',
    'book',
    g('Yucai Zhu Multivariable System Identification for Process Control'),
    ['sid', 'mpc'],
    'Written for MPC practitioners (asymptotic method, GBN).'
  ),
  R(
    'luyben_plantwide',
    'Plantwide Process Control',
    'Luyben, Tyréus, Luyben',
    'book',
    g('Luyben Plantwide Process Control'),
    ['proc'],
    'Inventory and throughput structure.'
  ),
  R(
    'luyben_distill',
    'Distillation Design and Control Using Aspen Simulation',
    'W. L. Luyben',
    'book',
    g('Luyben Distillation Design and Control Using Aspen Simulation'),
    ['proc'],
    'Dynamic column control studies.'
  ),
  R(
    'kister',
    'Distillation Operation',
    'Henry Kister',
    'book',
    g('Kister Distillation Operation'),
    ['proc'],
    'Operational and control realities of columns.'
  ),
  R(
    'jelali',
    'Control Performance Management in Industrial Automation',
    'M. Jelali',
    'book',
    g('Jelali Control Performance Management in Industrial Automation'),
    ['cpm'],
    'CPM methods survey.'
  ),
  R(
    'bequette',
    'Process Control: Modeling, Design and Simulation',
    'B. Wayne Bequette',
    'book',
    g('Bequette Process Control Modeling Design and Simulation'),
    ['dyn', 'mpc'],
    'Modeling-focused with MATLAB examples.'
  ),
  R(
    'liptak',
    "Instrument Engineers' Handbook",
    'Béla Lipták (ed.)',
    'book',
    g('Liptak Instrument Engineers Handbook'),
    ['inst', 'arc'],
    'Encyclopaedic reference for measurements and control.'
  ),
  R(
    'edgar_opt',
    'Optimization of Chemical Processes',
    'Edgar, Himmelblau, Lasdon',
    'book',
    g('Edgar Himmelblau Lasdon Optimization of Chemical Processes'),
    ['opt'],
    'LP, NLP and RTO foundations.'
  ),
  R(
    'biegler',
    'Nonlinear Programming',
    'Lorenz Biegler',
    'book',
    g('Biegler Nonlinear Programming SIAM'),
    ['opt', 'mpc'],
    'Advanced optimisation for process systems.'
  ),
  R(
    'mokhatab_lng',
    'Handbook of Liquefied Natural Gas',
    'Mokhatab, Mak, Valappil, Wood',
    'book',
    g('Handbook of Liquefied Natural Gas Mokhatab'),
    ['proc'],
    'LNG processes, including control & operations.'
  ),
  R(
    'sadeghbeigi',
    'Fluid Catalytic Cracking Handbook',
    'Reza Sadeghbeigi',
    'book',
    g('Sadeghbeigi Fluid Catalytic Cracking Handbook'),
    ['proc'],
    'FCC process fundamentals.'
  ),
  R(
    'hollifield_alarm',
    'Alarm Management: A Comprehensive Guide',
    'Hollifield & Habibi',
    'book',
    g('Hollifield Habibi Alarm Management Comprehensive Guide'),
    ['inst'],
    'Practical ISA-18.2 implementation.'
  ),
  R(
    'hp_hmi',
    'The High Performance HMI Handbook',
    'Hollifield, Oliver, Nimmo, Habibi',
    'book',
    g('High Performance HMI Handbook Hollifield'),
    ['inst'],
    'HMI design for situational awareness.'
  ),
  R(
    'fortuna_soft',
    'Soft Sensors for Monitoring and Control of Industrial Processes',
    'Fortuna et al.',
    'book',
    g('Fortuna Soft Sensors for Monitoring and Control of Industrial Processes'),
    ['inf'],
    'Soft sensor design methods.'
  ),
  // Papers
  R(
    'qin_badgwell',
    'A survey of industrial model predictive control technology (2003)',
    'Qin & Badgwell',
    'paper',
    'https://doi.org/10.1016/S0967-0661(02)00186-7',
    ['mpc'],
    'The landmark survey of commercial MPC.'
  ),
  R(
    'darby_nikolaou',
    'MPC: Current practice and challenges (2012)',
    'Darby & Nikolaou',
    'paper',
    sch('Darby Nikolaou MPC current practice and challenges'),
    ['mpc'],
    'Practitioner view of MPC design and tuning.'
  ),
  R(
    'cutler_dmc',
    'Dynamic Matrix Control — a computer control algorithm (1980)',
    'Cutler & Ramaker',
    'paper',
    sch('Cutler Ramaker Dynamic matrix control computer control algorithm'),
    ['mpc'],
    'Where DMC started.'
  ),
  R(
    'morari_lee',
    'Model predictive control: past, present and future (1999)',
    'Morari & Lee',
    'paper',
    sch('Morari Lee Model predictive control past present and future'),
    ['mpc'],
    'Historical perspective.'
  ),
  R(
    'skogestad_simc',
    'Simple analytic rules for model reduction and PID controller tuning (2003)',
    'S. Skogestad',
    'paper',
    sch('Skogestad Simple analytic rules for model reduction and PID controller tuning'),
    ['pid'],
    'SIMC rules and the half rule.'
  ),
  R(
    'skogestad_home',
    'Sigurd Skogestad — publications & lecture notes',
    'NTNU',
    'course',
    'https://folk.ntnu.no/skoge/',
    ['pid', 'proc', 'arc'],
    'Free papers on tuning, plantwide control, distillation.'
  ),
  R(
    'skogestad_plantwide',
    'Control structure design for complete chemical plants (2004)',
    'S. Skogestad',
    'paper',
    sch('Skogestad Control structure design for complete chemical plants'),
    ['proc'],
    'Systematic plantwide procedure.'
  ),
  R(
    'desborough_miller',
    'Increasing customer value of industrial control performance monitoring (2002)',
    'Desborough & Miller',
    'paper',
    sch('Desborough Miller Increasing customer value of industrial control performance monitoring Honeywell'),
    ['cpm'],
    "Honeywell's study of 26,000 loops."
  ),
  R(
    'harris_index',
    'Assessment of closed-loop performance (1989)',
    'T. J. Harris',
    'paper',
    sch('Harris 1989 Assessment of closed-loop performance'),
    ['cpm'],
    'Minimum-variance benchmark.'
  ),
  R(
    'thornhill',
    'Advances and new directions in plant-wide disturbance detection and diagnosis',
    'Thornhill & Horch',
    'paper',
    sch('Thornhill Horch plant-wide disturbance detection diagnosis'),
    ['cpm'],
    'Oscillation diagnosis across plants.'
  ),
  R(
    'choudhury_stiction',
    'Modelling valve stiction (2005)',
    'Choudhury, Thornhill, Shah',
    'paper',
    sch('Choudhury Thornhill Shah Modelling valve stiction'),
    ['inst', 'cpm'],
    'The two-parameter stiction model used in this app.'
  ),
  R(
    'wood_berry',
    'Terminal composition control of a binary distillation column (1973)',
    'Wood & Berry',
    'paper',
    sch('Wood Berry 1973 Terminal composition control of a binary distillation column'),
    ['proc', 'arc'],
    'Source of the Wood–Berry 2×2 model.'
  ),
  R(
    'prett_morari',
    'Shell Process Control Workshop (1987)',
    'Prett & Morari',
    'paper',
    sch('Shell standard control problem heavy oil fractionator Prett Morari'),
    ['mpc'],
    'Source of the Shell fractionator benchmark.'
  ),
  R(
    'te_process',
    'Tennessee Eastman challenge process — code',
    'Downs & Vogel / N. L. Ricker',
    'software',
    'https://depts.washington.edu/control/LARRY/TE/download.html',
    ['proc', 'mpc'],
    'Classic plantwide benchmark simulator.'
  ),
  R(
    'zhu_paper',
    'Multivariable process identification for MPC: the asymptotic method',
    'Y. Zhu',
    'paper',
    sch('Zhu multivariable process identification MPC asymptotic method'),
    ['sid'],
    'Practical MIMO identification.'
  ),
  R(
    'kadlec_soft',
    'Data-driven soft sensors in the process industry (2009)',
    'Kadlec, Gabrys, Strandt',
    'paper',
    sch('Kadlec Gabrys Strandt Data-driven soft sensors in the process industry'),
    ['inf'],
    'Comprehensive soft sensor review.'
  ),
  R(
    'lng_apc_papers',
    'LNG advanced process control papers',
    'Various',
    'paper',
    sch('LNG liquefaction model predictive control industrial application'),
    ['proc', 'mpc'],
    'Scholar search: LNG APC case studies.'
  ),
  R(
    'ethylene_apc',
    'Ethylene plant APC papers',
    'Various',
    'paper',
    sch('ethylene plant model predictive control cracking furnace cold end'),
    ['proc', 'mpc'],
    'Scholar search: ethylene APC.'
  ),
  R(
    'ccc_compressor',
    'Compressor surge control fundamentals',
    'Various',
    'paper',
    g('compressor surge control fundamentals anti-surge controller tutorial'),
    ['proc'],
    'Search: anti-surge tutorials and vendor notes.'
  ),
  // Software / tools
  R(
    'python_control',
    'Python Control Systems Library',
    'python-control',
    'software',
    'https://python-control.readthedocs.io/',
    ['dyn', 'pid'],
    'Transfer functions, Bode, step responses.'
  ),
  R(
    'gekko',
    'GEKKO Optimization Suite',
    'APMonitor',
    'software',
    'https://gekko.readthedocs.io/',
    ['mpc', 'opt', 'dyn'],
    'Dynamic simulation, MPC, MHE in Python.'
  ),
  R(
    'do_mpc',
    'do-mpc',
    'TU Dortmund',
    'software',
    'https://www.do-mpc.com/',
    ['mpc'],
    'Python toolbox for (nonlinear) MPC & MHE.'
  ),
  R(
    'casadi',
    'CasADi',
    'Andersson et al.',
    'software',
    'https://web.casadi.org/',
    ['mpc', 'opt'],
    'Symbolic framework for optimal control.'
  ),
  R('acados', 'acados', 'acados team', 'software', 'https://docs.acados.org/', ['mpc'], 'Fast embedded NMPC solvers.'),
  R(
    'osqp',
    'OSQP QP solver',
    'Stellato et al.',
    'software',
    'https://osqp.org/',
    ['mpc', 'opt'],
    'Solve MPC quadratic programs in Python.'
  ),
  R(
    'pyomo',
    'Pyomo',
    'Sandia et al.',
    'software',
    'https://www.pyomo.org/',
    ['opt'],
    'Algebraic optimisation modelling in Python.'
  ),
  R(
    'sippy',
    'SIPPY — Systems Identification Package for PYthon',
    'CPCLAB Univ. of Pisa',
    'software',
    'https://github.com/CPCLAB-UNIPI/SIPPY',
    ['sid'],
    'ARX, ARMAX, OE, subspace in Python.'
  ),
  R(
    'matlab_sysid',
    'MATLAB System Identification Toolbox',
    'MathWorks',
    'software',
    'https://www.mathworks.com/products/sysid.html',
    ['sid'],
    'Industry-standard ID toolbox.'
  ),
  R(
    'matlab_mpc',
    'MATLAB Model Predictive Control Toolbox',
    'MathWorks',
    'software',
    'https://www.mathworks.com/products/model-predictive-control.html',
    ['mpc'],
    'Design and simulate MPC.'
  ),
  R(
    'dwsim',
    'DWSIM open-source process simulator',
    'DWSIM',
    'software',
    'https://dwsim.org/',
    ['proc', 'dyn'],
    'Free steady-state & dynamic flowsheeting.'
  ),
  R(
    'openmodelica',
    'OpenModelica',
    'OSMC',
    'software',
    'https://openmodelica.org/',
    ['dyn'],
    'Equation-based dynamic modelling.'
  ),
  R(
    'pandas',
    'pandas',
    'pandas dev team',
    'software',
    'https://pandas.pydata.org/',
    ['plat', 'inf'],
    'Historian data wrangling.'
  ),
  R(
    'sklearn',
    'scikit-learn',
    'scikit-learn',
    'software',
    'https://scikit-learn.org/',
    ['inf', 'plat'],
    'PLS, PCA, regression for inferentials.'
  ),
  R(
    'jupyter',
    'Project Jupyter',
    'Jupyter',
    'software',
    'https://jupyter.org/',
    ['plat'],
    'Notebooks for analysis and training.'
  ),
  R(
    'tclab',
    'TCLab temperature control lab kit',
    'APMonitor',
    'software',
    'https://apmonitor.com/heat.htm',
    ['pid', 'mpc', 'sid'],
    'Low-cost Arduino lab for real PID/MPC practice.'
  ),
  // Vendors
  R(
    'aspen_dmc3',
    'Aspen DMC3 / Aspen Watch / IQ',
    'AspenTech',
    'vendor',
    g('AspenTech Aspen DMC3 advanced process control'),
    ['mpc', 'plat', 'sid'],
    'DMC3 controller, SmartStep, Aspen Watch performance monitoring.'
  ),
  R(
    'aspen_watch',
    'Aspen Watch performance monitoring',
    'AspenTech',
    'vendor',
    g('Aspen Watch APC performance monitoring'),
    ['cpm'],
    'APC sustainment tooling.'
  ),
  R(
    'honeywell_profit',
    'Honeywell Profit Suite (Profit Controller / RMPCT, Profit Stepper)',
    'Honeywell',
    'vendor',
    g('Honeywell Profit Suite Profit Controller RMPCT'),
    ['mpc', 'plat'],
    'Range control, funnel tuning, automated testing.'
  ),
  R(
    'yokogawa_apc',
    'Yokogawa APC (PACE / Exapilot)',
    'Yokogawa',
    'vendor',
    g('Yokogawa Platform for Advanced Control and Estimation'),
    ['mpc', 'plat'],
    'Yokogawa/Shell APC platform.'
  ),
  R(
    'emerson_mpc',
    'Emerson DeltaV PredictPro / MPC',
    'Emerson',
    'vendor',
    g('Emerson DeltaV PredictPro model predictive control'),
    ['mpc', 'plat'],
    'Embedded MPC in DeltaV.'
  ),
  R(
    'aveva_apc',
    'AVEVA APC (Connoisseur)',
    'AVEVA',
    'vendor',
    g('AVEVA Advanced Process Control Connoisseur'),
    ['mpc', 'plat'],
    'Adaptive MPC platform.'
  ),
  // Standards
  R(
    'isa_51',
    'ISA-5.1 Instrumentation Symbols and Identification',
    'ISA',
    'standard',
    g('ISA-5.1 Instrumentation Symbols and Identification'),
    ['inst'],
    'P&ID symbols and tag conventions.'
  ),
  R(
    'isa182',
    'ISA-18.2 Management of Alarm Systems',
    'ISA',
    'standard',
    g('ISA-18.2 management of alarm systems for the process industries'),
    ['inst'],
    'Alarm management lifecycle.'
  ),
  R(
    'isa101',
    'ISA-101 HMI for Process Automation',
    'ISA',
    'standard',
    g('ISA-101 human machine interfaces process automation'),
    ['inst'],
    'HMI philosophy and lifecycle.'
  ),
  R(
    'iec61511',
    'IEC 61511 / ISA-84 Functional Safety',
    'IEC / ISA',
    'standard',
    g('IEC 61511 ISA 84 functional safety process industry'),
    ['inst'],
    'SIS lifecycle; APC must stay outside the SIS.'
  ),
  R(
    'isa95',
    'ISA-95 Enterprise-Control Integration',
    'ISA',
    'standard',
    g('ISA-95 enterprise control system integration'),
    ['plat'],
    'Where APC sits in the automation pyramid.'
  ),
  R(
    'iec62443',
    'ISA/IEC 62443 Industrial Cybersecurity',
    'ISA / IEC',
    'standard',
    g('ISA IEC 62443 industrial cybersecurity'),
    ['plat'],
    'Securing APC servers and interfaces.'
  ),
  // Community / news
  R(
    'controlglobal',
    'Control magazine & “Control Talk” (McMillan)',
    'Control Global',
    'community',
    'https://www.controlglobal.com/',
    ['pid', 'arc', 'mpc', 'proj'],
    'Industry articles, columns, webinars.'
  ),
  R(
    'controleng',
    'Control Engineering magazine',
    'Control Engineering',
    'community',
    'https://www.controleng.com/',
    ['pid', 'plat'],
    'Automation news & tutorials.'
  ),
  R(
    'hydrocarbon_proc',
    'Hydrocarbon Processing',
    'Gulf Energy',
    'community',
    'https://www.hydrocarbonprocessing.com/',
    ['proc', 'mpc', 'opt'],
    'Refining & petrochem APC case studies.'
  ),
  R(
    'reddit_ct',
    'r/ControlTheory',
    'Reddit',
    'community',
    'https://www.reddit.com/r/ControlTheory/',
    ['dyn', 'mpc'],
    'Discussion forum.'
  ),
  R(
    'ifac',
    'IFAC — International Federation of Automatic Control',
    'IFAC',
    'community',
    'https://www.ifac-control.org/',
    ['mpc', 'sid'],
    'Conferences (ADCHEM, DYCOPS) and papers.'
  ),
  R(
    'aiche_cast',
    'AIChE CAST Division',
    'AIChE',
    'community',
    g('AIChE CAST division computing and systems technology'),
    ['dyn', 'mpc', 'opt'],
    'Process systems engineering community.'
  ),
];
