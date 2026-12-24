export type ClassTask = {
  id: string;
  full_name: string;
  /** `yyyy-mm-dd`, the last day to submit, in Latvian time. */
  due_on: string | null;
};

export type ClassScore = {
  subm_id: string;
  received_tenths: number;
  possible_tenths: number;
  solved: boolean;
  late: boolean;
};

export type ClassSummary = {
  id: number;
  name: string;
  join_code: string;
  member_count: number;
  task_count: number;
  task_ids: string[];
};

export type ClassMember = {
  uuid: string;
  username: string;
  firstname: string;
  lastname: string;
  /** Best result by task ID. Tasks without a finished submission are absent. */
  scores: Record<string, ClassScore>;
};

/** What the teacher sees. */
export type ClassDetails = ClassSummary & {
  tasks: ClassTask[];
  members: ClassMember[];
};

/** A joined class as the pupil sees it. */
export type Assignment = {
  class_id: number;
  class_name: string;
  teacher_name: string;
  tasks: ClassTask[];
  scores: Record<string, ClassScore>;
};

export type ClassInvite = {
  class_id: number;
  class_name: string;
  teacher_name: string;
  joined: boolean;
  own: boolean;
};

export type Teacher = {
  username: string;
  firstname: string;
  lastname: string;
  class_count: number;
};
