import { useState } from 'react'
import { SortableList } from '@/components/ui/SortableList'

// Showcase only: a deletable example of SortableList. See docs/components/drag-drop.md.
type DemoTask = { id: string; title: string }

const INITIAL_TASKS: readonly DemoTask[] = [
  { id: 'plan', title: 'Plan the sprint' },
  { id: 'design', title: 'Review the design' },
  { id: 'build', title: 'Build the feature' },
  { id: 'test', title: 'Write the tests' },
  { id: 'ship', title: 'Ship the release' },
]

export default function SortableListDemo() {
  const [tasks, setTasks] = useState(INITIAL_TASKS)

  return (
    <div className="flex flex-col gap-3">
      <SortableList
        label="Sprint tasks"
        items={tasks}
        getKey={(task) => task.id}
        getLabel={(task) => task.title}
        renderItem={(task) => (
          <span className="text-sm text-foreground">{task.title}</span>
        )}
        onReorder={setTasks}
      />
      <p className="text-sm text-muted-foreground">
        Current order: {tasks.map((task) => task.title).join(', ')}
      </p>
    </div>
  )
}
