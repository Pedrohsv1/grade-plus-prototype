export type DayKey = "Seg" | "Ter" | "Qua" | "Qui" | "Sex" | "Sab" | "Dom"

export type ShiftKey = "manha" | "tarde" | "noite"

export interface TimeSlot {
  id: string
  time: string
  shift: ShiftKey
  code: string
}

export interface ClassSection {
  id: string
  courseCode: string
  courseName: string
  semester: number
  category: "Obrigatórias" | "Optativas"
  department: string
  courseProgram: string
  workload: 30 | 60 | 120 | 240
  sectionLabel: string
  professor: string
  professorApproval: number
  daysLabel: string
  timeRangeLabel: string
  scheduleCode: string
  shift: ShiftKey
  chancePercent: number
  enrolledCount: number
  capacity: number
  room: string
  rating: number
  reviewsCount: number
  summary: string
  prerequisites: string[]
  slots: Array<{ day: DayKey; slotId: string }>
}

export interface SavedSchedule {
  id: string
  name: string
  starred: boolean
  sectionIds: string[]
}

export type SectionActionKind = "add" | "remove" | "replace"

export interface SectionConflictInfo {
  action: SectionActionKind
  sameCourseConflicts: ClassSection[]
  timeConflicts: ClassSection[]
  toReplace: ClassSection[]
  reasonText: string | null
}

export function getSectionConflictInfo(
  section: ClassSection,
  enrolledSections: ClassSection[]
): SectionConflictInfo {
  if (enrolledSections.some((s) => s.id === section.id)) {
    return {
      action: "remove",
      sameCourseConflicts: [],
      timeConflicts: [],
      toReplace: [],
      reasonText: null,
    }
  }

  const sameCourseConflicts = enrolledSections.filter(
    (enrolled) => enrolled.courseCode === section.courseCode
  )

  const sectionSlotKeys = new Set(
    section.slots.map((slot) => `${slot.day}-${slot.slotId}`)
  )
  const timeConflicts = enrolledSections.filter((enrolled) =>
    enrolled.slots.some((slot) => sectionSlotKeys.has(`${slot.day}-${slot.slotId}`))
  )

  const uniqueMap = new Map<string, ClassSection>()
  for (const item of [...sameCourseConflicts, ...timeConflicts]) {
    uniqueMap.set(item.id, item)
  }
  const toReplace = Array.from(uniqueMap.values())

  if (toReplace.length === 0) {
    return {
      action: "add",
      sameCourseConflicts: [],
      timeConflicts: [],
      toReplace: [],
      reasonText: null,
    }
  }

  const replacedNames = toReplace
    .map((item) => `${item.courseCode} (${item.sectionLabel})`)
    .join(" e ")

  let reasonText: string
  if (sameCourseConflicts.length > 0 && timeConflicts.length > 0) {
    reasonText = `Substitui ${replacedNames} (mesma matéria e horário)`
  } else if (sameCourseConflicts.length > 0) {
    reasonText = `Substitui ${replacedNames} (mesma matéria)`
  } else {
    reasonText = `Substitui ${replacedNames} (conflito de horário)`
  }

  return {
    action: "replace",
    sameCourseConflicts,
    timeConflicts,
    toReplace,
    reasonText,
  }
}

export const DAYS: DayKey[] = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"]

export const TIME_SLOTS: TimeSlot[] = [
  // Manhã
  { id: "M1", time: "07:00", shift: "manha", code: "M1" },
  { id: "M2", time: "07:50", shift: "manha", code: "M2" },
  { id: "M3", time: "08:50", shift: "manha", code: "M3" },
  { id: "M4", time: "09:40", shift: "manha", code: "M4" },
  { id: "M5", time: "10:30", shift: "manha", code: "M5" },
  { id: "M6", time: "11:30", shift: "manha", code: "M6" },
  // Tarde
  { id: "T1", time: "13:00", shift: "tarde", code: "T1" },
  { id: "T2", time: "13:50", shift: "tarde", code: "T2" },
  { id: "T3", time: "14:50", shift: "tarde", code: "T3" },
  { id: "T4", time: "15:40", shift: "tarde", code: "T4" },
  { id: "T5", time: "16:40", shift: "tarde", code: "T5" },
  { id: "T6", time: "17:30", shift: "tarde", code: "T6" },
  // Noite
  { id: "N1", time: "18:40", shift: "noite", code: "N1" },
  { id: "N2", time: "19:30", shift: "noite", code: "N2" },
  { id: "N3", time: "20:30", shift: "noite", code: "N3" },
  { id: "N4", time: "21:20", shift: "noite", code: "N4" },
]

export const COURSE_OPTIONS = [
  { value: "todos", label: "Curso" },
  { value: "bti", label: "BTI" },
  { value: "es", label: "Eng. de Software" },
  { value: "cc", label: "Ciência da Comp." },
  { value: "ia", label: "Inteligência Artificial" },
]

export const SEMESTER_OPTIONS = [
  { value: "todos", label: "Todos semestres" },
  { value: "4", label: "4° Semestre" },
  { value: "5", label: "5° Semestre" },
  { value: "6", label: "6° Semestre" },
  { value: "7", label: "7° Semestre" },
]

export const DEPARTMENT_OPTIONS = [
  { value: "IMD/UFRN", label: "IMD/UFRN" },
  { value: "DIMAp/UFRN", label: "DIMAp/UFRN" },
  { value: "ECT/UFRN", label: "ECT/UFRN" },
  { value: "todos", label: "Todos deptos." },
]

export const SHIFT_OPTIONS = [
  { value: "todos", label: "Horários" },
  { value: "manha", label: "Manhã" },
  { value: "tarde", label: "Tarde" },
  { value: "noite", label: "Noite" },
]

export const SCHEDULE_CODE_OPTIONS = [
  { value: "todos", label: "T12, T23..." },
  { value: "M12", label: "M12 (07:00 - 08:40)" },
  { value: "M34", label: "M34 (08:50 - 10:30)" },
  { value: "M56", label: "M56 (10:30 - 12:10)" },
  { value: "T12", label: "T12 (13:00 - 14:40)" },
  { value: "T34", label: "T34 (14:50 - 16:30)" },
  { value: "N12", label: "N12 (18:40 - 20:20)" },
]

export const MOCK_SECTIONS: ClassSection[] = [
  // 5° semestre — IMD003 (3 turmas: Turma 01 matriculada em Grade 4; Turma 02 mesma matéria em outro horário; Turma 03 mesma matéria + mesmo horário)
  {
    id: "imd003-t01",
    courseCode: "IMD003",
    courseName: "Desenvolvimento de dispositivos móveis",
    semester: 5,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 60,
    sectionLabel: "Turma 01",
    professor: "Prof. Caio Medeiros",
    professorApproval: 95,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "07:00 - 8:40",
    scheduleCode: "24M12",
    shift: "manha",
    chancePercent: 79,
    enrolledCount: 132,
    capacity: 45,
    room: "CIVT - Sala B204",
    rating: 4.9,
    reviewsCount: 84,
    summary:
      "Arquitetura de aplicativos mobile multiplataforma, gestão de estado, consumo de APIs REST e publicação em lojas.",
    prerequisites: ["IMD0040 - Linguagem de Programação II", "IMD0034 - Engenharia de Software"],
    slots: [
      { day: "Seg", slotId: "M1" },
      { day: "Seg", slotId: "M2" },
      { day: "Qua", slotId: "M1" },
      { day: "Qua", slotId: "M2" },
    ],
  },
  {
    id: "imd003-t02",
    courseCode: "IMD003",
    courseName: "Desenvolvimento de dispositivos móveis",
    semester: 5,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 60,
    sectionLabel: "Turma 02",
    professor: "Profa. Helena Duarte",
    professorApproval: 45,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "10:30 - 12:10",
    scheduleCode: "35M56",
    shift: "manha",
    chancePercent: 100,
    enrolledCount: 24,
    capacity: 40,
    room: "CIVT - Lab A104",
    rating: 3.6,
    reviewsCount: 31,
    summary:
      "Desenvolvimento nativo Android com Kotlin, Jetpack Compose, persistência local e testes instrumentados.",
    prerequisites: ["IMD0040 - Linguagem de Programação II"],
    slots: [
      { day: "Ter", slotId: "M5" },
      { day: "Ter", slotId: "M6" },
      { day: "Qui", slotId: "M5" },
      { day: "Qui", slotId: "M6" },
    ],
  },
  {
    id: "imd003-t03",
    courseCode: "IMD003",
    courseName: "Desenvolvimento de dispositivos móveis",
    semester: 5,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 60,
    sectionLabel: "Turma 03",
    professor: "Prof. Lucas Amaral",
    professorApproval: 87,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "07:00 - 8:40",
    scheduleCode: "24M12",
    shift: "manha",
    chancePercent: 92,
    enrolledCount: 51,
    capacity: 45,
    room: "CIVT - Sala B108",
    rating: 4.6,
    reviewsCount: 44,
    summary:
      "Aplicativos híbridos com React Native, animações nativas, offline-first e integração com sensores móveis.",
    prerequisites: ["IMD0040 - Linguagem de Programação II"],
    slots: [
      { day: "Seg", slotId: "M1" },
      { day: "Seg", slotId: "M2" },
      { day: "Qua", slotId: "M1" },
      { day: "Qua", slotId: "M2" },
    ],
  },

  // 6° semestre — IMD012 (IMD A103 dá conflito de horário com IMD003 Turma 01 em Seg, Quar 07:00-8:40!)
  {
    id: "imd012-t01",
    courseCode: "IMD012",
    courseName: "Banco de dados",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "bti",
    workload: 60,
    sectionLabel: "IMD A103",
    professor: "Prof. Caio Medeiros",
    professorApproval: 95,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "07:00 - 8:40",
    scheduleCode: "24M12",
    shift: "manha",
    chancePercent: 79,
    enrolledCount: 132,
    capacity: 50,
    room: "CIVT - Sala A103",
    rating: 4.8,
    reviewsCount: 112,
    summary:
      "Modelagem entidade-relacionamento, normalização, SQL avançado, índices, transações ACID e bancos NoSQL.",
    prerequisites: ["IMD0039 - Estruturas de Dados Básicas II"],
    slots: [
      { day: "Seg", slotId: "M1" },
      { day: "Seg", slotId: "M2" },
      { day: "Qua", slotId: "M1" },
      { day: "Qua", slotId: "M2" },
    ],
  },
  {
    id: "imd012-t02",
    courseCode: "IMD012",
    courseName: "Banco de dados",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "bti",
    workload: 60,
    sectionLabel: "IMD A104",
    professor: "Prof. Marcos Vinícius",
    professorApproval: 88,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "08:50 - 10:30",
    scheduleCode: "24M34",
    shift: "manha",
    chancePercent: 94,
    enrolledCount: 41,
    capacity: 50,
    room: "CIVT - Sala A104",
    rating: 4.5,
    reviewsCount: 54,
    summary:
      "Projeto de banco de dados relacional, otimização de consultas PostgreSQL e arquitetura de dados distribuídos.",
    prerequisites: ["IMD0039 - Estruturas de Dados Básicas II"],
    slots: [
      { day: "Seg", slotId: "M3" },
      { day: "Seg", slotId: "M4" },
      { day: "Qua", slotId: "M3" },
      { day: "Qua", slotId: "M4" },
    ],
  },
  {
    id: "imd012-t03",
    courseCode: "IMD012",
    courseName: "Banco de dados",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "bti",
    workload: 60,
    sectionLabel: "Turma 03",
    professor: "Profa. Camila Rezende",
    professorApproval: 91,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "13:00 - 14:40",
    scheduleCode: "35T12",
    shift: "tarde",
    chancePercent: 97,
    enrolledCount: 36,
    capacity: 50,
    room: "CIVT - Lab B201",
    rating: 4.7,
    reviewsCount: 48,
    summary:
      "Modelagem dimensional, data lakes, consultas analíticas em SQL e governança de dados modernos.",
    prerequisites: ["IMD0039 - Estruturas de Dados Básicas II"],
    slots: [
      { day: "Ter", slotId: "T1" },
      { day: "Ter", slotId: "T2" },
      { day: "Qui", slotId: "T1" },
      { day: "Qui", slotId: "T2" },
    ],
  },

  // 6° semestre — IMD034 (Turma 01 dá conflito em 24M12; Turma 02 livre em 35M34 e conflita com IMD043)
  {
    id: "imd034-t01",
    courseCode: "IMD034",
    courseName: "Engenharia de software II",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 60,
    sectionLabel: "Turma 01",
    professor: "Profa. Beatriz Nogueira",
    professorApproval: 92,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "07:00 - 8:40",
    scheduleCode: "24M12",
    shift: "manha",
    chancePercent: 86,
    enrolledCount: 68,
    capacity: 55,
    room: "CIVT - Sala B302",
    rating: 4.7,
    reviewsCount: 73,
    summary:
      "Arquitetura limpa, testes automatizados, integração contínua, métricas de qualidade e manutenção evolutiva.",
    prerequisites: ["IMD0033 - Engenharia de Software I"],
    slots: [
      { day: "Seg", slotId: "M1" },
      { day: "Seg", slotId: "M2" },
      { day: "Qua", slotId: "M1" },
      { day: "Qua", slotId: "M2" },
    ],
  },
  {
    id: "imd034-t02",
    courseCode: "IMD034",
    courseName: "Engenharia de software II",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 60,
    sectionLabel: "Turma 02",
    professor: "Prof. André Cavalcanti",
    professorApproval: 89,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "08:50 - 10:30",
    scheduleCode: "35M34",
    shift: "manha",
    chancePercent: 93,
    enrolledCount: 44,
    capacity: 50,
    room: "CIVT - Sala B205",
    rating: 4.6,
    reviewsCount: 52,
    summary:
      "Engenharia de requisitos ágil, DDD, refatoração contínua, observabilidade e cultura DevOps.",
    prerequisites: ["IMD0033 - Engenharia de Software I"],
    slots: [
      { day: "Ter", slotId: "M3" },
      { day: "Ter", slotId: "M4" },
      { day: "Qui", slotId: "M3" },
      { day: "Qui", slotId: "M4" },
    ],
  },

  // 5° semestre — IMD043 (Turma 01 conflita em 35M34 com IMD034 Turma 02; Turma 02 conflita em 24T34 com IMD105)
  {
    id: "imd043-t01",
    courseCode: "IMD043",
    courseName: "Sistemas operacionais",
    semester: 5,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "cc",
    workload: 60,
    sectionLabel: "Turma 01",
    professor: "Prof. Henrique Farias",
    professorApproval: 61,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "08:50 - 10:30",
    scheduleCode: "35M34",
    shift: "manha",
    chancePercent: 74,
    enrolledCount: 96,
    capacity: 45,
    room: "CIVT - Sala A205",
    rating: 4.1,
    reviewsCount: 69,
    summary:
      "Processos, threads, escalonamento de CPU, sincronização, memória virtual e sistemas de arquivos em Linux.",
    prerequisites: ["IMD0039 - Estruturas de Dados Básicas II"],
    slots: [
      { day: "Ter", slotId: "M3" },
      { day: "Ter", slotId: "M4" },
      { day: "Qui", slotId: "M3" },
      { day: "Qui", slotId: "M4" },
    ],
  },
  {
    id: "imd043-t02",
    courseCode: "IMD043",
    courseName: "Sistemas operacionais",
    semester: 5,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "cc",
    workload: 60,
    sectionLabel: "Turma 02",
    professor: "Profa. Renata Lins",
    professorApproval: 84,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "14:50 - 16:30",
    scheduleCode: "24T34",
    shift: "tarde",
    chancePercent: 89,
    enrolledCount: 54,
    capacity: 45,
    room: "CIVT - Lab A202",
    rating: 4.4,
    reviewsCount: 38,
    summary:
      "Programação concorrente, containers, virtualização de kernel e diagnóstico de desempenho em sistemas POSIX.",
    prerequisites: ["IMD0039 - Estruturas de Dados Básicas II"],
    slots: [
      { day: "Seg", slotId: "T3" },
      { day: "Seg", slotId: "T4" },
      { day: "Qua", slotId: "T3" },
      { day: "Qua", slotId: "T4" },
    ],
  },

  // 6° semestre — IMD105 (Turma 01 em 24T34; Turma 02 em 24M34 conflitando com IMD012 A104)
  {
    id: "imd105-t01",
    courseCode: "IMD105",
    courseName: "Aprendizado de máquina aplicado",
    semester: 6,
    category: "Optativas",
    department: "IMD/UFRN",
    courseProgram: "ia",
    workload: 60,
    sectionLabel: "Turma 01",
    professor: "Prof. Rafael Alencar",
    professorApproval: 96,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "14:50 - 16:30",
    scheduleCode: "24T34",
    shift: "tarde",
    chancePercent: 62,
    enrolledCount: 158,
    capacity: 40,
    room: "CIVT - Lab IA 02",
    rating: 4.95,
    reviewsCount: 146,
    summary:
      "Modelos supervisionados, redes neurais modernas, transformers, avaliação de viés e deploy de pipelines de ML.",
    prerequisites: ["IMD0038 - Probabilidade", "IMD0039 - Estruturas de Dados II"],
    slots: [
      { day: "Seg", slotId: "T3" },
      { day: "Seg", slotId: "T4" },
      { day: "Qua", slotId: "T3" },
      { day: "Qua", slotId: "T4" },
    ],
  },
  {
    id: "imd105-t02",
    courseCode: "IMD105",
    courseName: "Aprendizado de máquina aplicado",
    semester: 6,
    category: "Optativas",
    department: "IMD/UFRN",
    courseProgram: "ia",
    workload: 60,
    sectionLabel: "Turma 02",
    professor: "Profa. Sofia Mendes",
    professorApproval: 93,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "08:50 - 10:30",
    scheduleCode: "24M34",
    shift: "manha",
    chancePercent: 71,
    enrolledCount: 109,
    capacity: 40,
    room: "CIVT - Lab IA 01",
    rating: 4.88,
    reviewsCount: 77,
    summary:
      "Aprendizado profundo prático com PyTorch, visão computacional, LLMs e avaliação experimental.",
    prerequisites: ["IMD0038 - Probabilidade"],
    slots: [
      { day: "Seg", slotId: "M3" },
      { day: "Seg", slotId: "M4" },
      { day: "Qua", slotId: "M3" },
      { day: "Qua", slotId: "M4" },
    ],
  },

  // 5° semestre — IMD041 (Turma 01 em Sexta; Turma 02 em 35T34 conflitando com IMD088)
  {
    id: "imd041-t01",
    courseCode: "IMD041",
    courseName: "Design de interfaces e IHC",
    semester: 5,
    category: "Optativas",
    department: "IMD/UFRN",
    courseProgram: "bti",
    workload: 30,
    sectionLabel: "Turma 01",
    professor: "Profa. Larissa Vasconcelos",
    professorApproval: 98,
    daysLabel: "Sex",
    timeRangeLabel: "08:50 - 10:30",
    scheduleCode: "6M34",
    shift: "manha",
    chancePercent: 91,
    enrolledCount: 47,
    capacity: 45,
    room: "CIVT - Sala B106",
    rating: 4.92,
    reviewsCount: 95,
    summary:
      "Design systems, acessibilidade WCAG, prototipação de alta fidelidade no Figma e testes de usabilidade.",
    prerequisites: [],
    slots: [
      { day: "Sex", slotId: "M3" },
      { day: "Sex", slotId: "M4" },
    ],
  },
  {
    id: "imd041-t02",
    courseCode: "IMD041",
    courseName: "Design de interfaces e IHC",
    semester: 5,
    category: "Optativas",
    department: "IMD/UFRN",
    courseProgram: "bti",
    workload: 30,
    sectionLabel: "Turma 02",
    professor: "Prof. Gabriel Rocha",
    professorApproval: 94,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "14:50 - 16:30",
    scheduleCode: "35T34",
    shift: "tarde",
    chancePercent: 96,
    enrolledCount: 31,
    capacity: 45,
    room: "CIVT - Sala B102",
    rating: 4.75,
    reviewsCount: 42,
    summary:
      "Sistemas de design em código, microinterações, heurísticas de Nielsen e pesquisa qualitativa.",
    prerequisites: [],
    slots: [
      { day: "Ter", slotId: "T3" },
      { day: "Ter", slotId: "T4" },
      { day: "Qui", slotId: "T3" },
      { day: "Qui", slotId: "T4" },
    ],
  },

  // 6° semestre — IMD029 (Turma 01 à noite; Turma 02 em 24M12 conflitando com IMD003 Turma 01!)
  {
    id: "imd029-t01",
    courseCode: "IMD029",
    courseName: "Redes de computadores",
    semester: 6,
    category: "Obrigatórias",
    department: "DIMAp/UFRN",
    courseProgram: "cc",
    workload: 60,
    sectionLabel: "Turma 01",
    professor: "Prof. Eduardo Tavares",
    professorApproval: 74,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "18:40 - 20:20",
    scheduleCode: "24N12",
    shift: "noite",
    chancePercent: 98,
    enrolledCount: 33,
    capacity: 45,
    room: "DIMAp - Sala 04",
    rating: 4.2,
    reviewsCount: 41,
    summary:
      "Arquitetura TCP/IP, roteamento, HTTP/3, segurança de rede, sockets e análise de tráfego com Wireshark.",
    prerequisites: ["IMD0043 - Sistemas Operacionais"],
    slots: [
      { day: "Seg", slotId: "N1" },
      { day: "Seg", slotId: "N2" },
      { day: "Qua", slotId: "N1" },
      { day: "Qua", slotId: "N2" },
    ],
  },
  {
    id: "imd029-t02",
    courseCode: "IMD029",
    courseName: "Redes de computadores",
    semester: 6,
    category: "Obrigatórias",
    department: "IMD/UFRN",
    courseProgram: "cc",
    workload: 60,
    sectionLabel: "Turma 02",
    professor: "Profa. Juliana Brito",
    professorApproval: 86,
    daysLabel: "Seg, Quar",
    timeRangeLabel: "07:00 - 8:40",
    scheduleCode: "24M12",
    shift: "manha",
    chancePercent: 81,
    enrolledCount: 74,
    capacity: 45,
    room: "CIVT - Lab Redes 01",
    rating: 4.55,
    reviewsCount: 53,
    summary:
      "Protocolos de transporte, DNS, TLS, redes definidas por software (SDN) e laboratório prático em nuvem.",
    prerequisites: ["IMD0043 - Sistemas Operacionais"],
    slots: [
      { day: "Seg", slotId: "M1" },
      { day: "Seg", slotId: "M2" },
      { day: "Qua", slotId: "M1" },
      { day: "Qua", slotId: "M2" },
    ],
  },

  // 7° semestre — IMD088
  {
    id: "imd088-t01",
    courseCode: "IMD088",
    courseName: "Projeto integrado de sistemas web",
    semester: 7,
    category: "Optativas",
    department: "IMD/UFRN",
    courseProgram: "es",
    workload: 120,
    sectionLabel: "Turma 01",
    professor: "Prof. Thiago Bezerra",
    professorApproval: 91,
    daysLabel: "Ter, Quin",
    timeRangeLabel: "14:50 - 16:30",
    scheduleCode: "35T34",
    shift: "tarde",
    chancePercent: 84,
    enrolledCount: 52,
    capacity: 40,
    room: "CIVT - Lab Web 01",
    rating: 4.85,
    reviewsCount: 62,
    summary:
      "Desenvolvimento full-stack em equipe com React, TypeScript, APIs escaláveis, observabilidade e entrega contínua.",
    prerequisites: ["IMD012 - Banco de dados", "IMD034 - Engenharia de software II"],
    slots: [
      { day: "Ter", slotId: "T3" },
      { day: "Ter", slotId: "T4" },
      { day: "Qui", slotId: "T3" },
      { day: "Qui", slotId: "T4" },
    ],
  },
]

export const INITIAL_SCHEDULES: SavedSchedule[] = [
  {
    id: "grade-es",
    name: "Engenharia de software",
    starred: true,
    sectionIds: ["imd003-t01", "imd034-t02", "imd012-t03"],
  },
  {
    id: "grade-ia",
    name: "IA",
    starred: true,
    sectionIds: ["imd105-t01", "imd012-t02", "imd041-t01"],
  },
  {
    id: "grade-opt",
    name: "Focada em optativas",
    starred: false,
    sectionIds: ["imd105-t01", "imd041-t01", "imd088-t01"],
  },
  {
    id: "grade-4",
    name: "Grade 4",
    starred: false,
    sectionIds: ["imd003-t01"],
  },
]
