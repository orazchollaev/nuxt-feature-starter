export interface Note {
  id: string
  title: string
  body: string
  createdAt: string
  updatedAt: string
}

export type NoteInput = Pick<Note, "title" | "body">
