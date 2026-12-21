import type { Note, NoteInput } from "../types/note.type"

const STORAGE_KEY = "nuxt-feature-starter:notes"

// Notes live in localStorage, so they only exist in the browser. Pages call
// load() on mount and wait for `ready` before rendering anything note-related.
export const useNotesStore = defineStore("notes", () => {
  const notes = ref<Note[]>([])
  const ready = ref(false)

  const sorted = computed(() =>
    [...notes.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  )

  const persist = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.value))
  }

  const load = () => {
    if (ready.value || !import.meta.client) return
    try {
      notes.value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    } catch {
      notes.value = []
    }
    ready.value = true
  }

  const get = (id: string) => notes.value.find((n) => n.id === id)

  const add = (input: NoteInput): Note => {
    const now = new Date().toISOString()
    const note: Note = { id: crypto.randomUUID(), ...input, createdAt: now, updatedAt: now }
    notes.value.push(note)
    persist()
    return note
  }

  const update = (id: string, input: NoteInput) => {
    const note = get(id)
    if (!note) return
    Object.assign(note, input, { updatedAt: new Date().toISOString() })
    persist()
  }

  const remove = (id: string) => {
    notes.value = notes.value.filter((n) => n.id !== id)
    persist()
  }

  return { notes, sorted, ready, load, get, add, update, remove }
})
