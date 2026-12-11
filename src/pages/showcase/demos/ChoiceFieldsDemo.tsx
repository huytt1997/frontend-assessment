import { useState } from 'react'
import { Checkbox } from '@/components/ui/Checkbox'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Select } from '@/components/ui/Select'

const COUNTRIES = [
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany' },
  { value: 'jp', label: 'Japan', disabled: true },
]

const PLANS = [
  { value: 'monthly', label: 'Monthly', description: 'Billed every month.' },
  { value: 'annual', label: 'Annual', description: 'Billed once a year.' },
]

// Showcase only: a deletable usage example for Select, Checkbox and RadioGroup. See docs/components/forms.md.
export default function ChoiceFieldsDemo() {
  const [plan, setPlan] = useState('monthly')

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Select</h2>
        <Select
          label="Country"
          options={COUNTRIES}
          placeholder="Choose a country"
          description="A disabled option cannot be picked."
        />
        <Select
          label="Country with error"
          options={COUNTRIES}
          placeholder="Choose a country"
          error="Choose a country to continue."
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Checkbox</h2>
        <Checkbox label="Send me product news" />
        <Checkbox label="Accept the terms" error="You must accept the terms." />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">RadioGroup</h2>
        <RadioGroup
          name="billing"
          legend="Billing (controlled)"
          options={PLANS}
          value={plan}
          onValueChange={setPlan}
          description={`Selected: ${plan}`}
        />
        <RadioGroup
          name="billing-horizontal"
          legend="Billing (uncontrolled, horizontal)"
          options={PLANS}
          defaultValue="annual"
          orientation="horizontal"
        />
        <RadioGroup
          name="billing-error"
          legend="Billing with error"
          options={PLANS}
          required
          error="Choose a billing plan."
        />
      </section>
    </div>
  )
}
