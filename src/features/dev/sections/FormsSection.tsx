import { useState } from 'react'
import {
  Checkbox,
  DateInput,
  DropdownMenu,
  DropdownOption,
  RadioButton,
  Select,
  Switch,
  TextArea,
  TextInput,
} from '@/components/ui'
import { DevItem, DevSection } from '../DevSection'

const roles = [
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'radiographer', label: 'Radiology Technician' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'admin', label: 'Admin' },
]

export function FormsSection() {
  const [role, setRole] = useState<string>()
  const [date, setDate] = useState('2026-03-12')
  const [checked, setChecked] = useState(true)
  const [radio, setRadio] = useState('on')
  const [on, setOn] = useState(true)

  return (
    <DevSection id="forms" title="Form controls">
      <DevItem name="Text Input" node="2009:838" className="grid grid-cols-2">
        <TextInput label="Label" placeholder="Enter text" helper="Helper text" />
        <TextInput label="Label" defaultValue="Sample text" valid="Looks good." />
        <TextInput
          label="Label"
          type="email"
          placeholder="Enter your email"
          error="This field is required."
        />
        <TextInput label="Label" defaultValue="Sample text" helper="Helper text" disabled />
        <TextInput label="Label" defaultValue="Sample text" helper="Helper text" readOnly />
        <TextInput
          label="Label"
          type="password"
          placeholder="Enter password"
          helper="Helper text"
        />
        <TextInput
          label="Label"
          type="password"
          defaultValue="Xora@2026!"
          error="This field is required."
        />
        <TextInput label="Label" type="search" placeholder="Search patients" helper="Helper text" />
        <TextInput label="Label" type="search" defaultValue="Ahmed Hassan" valid="Looks good." />
        <TextInput
          label="Label"
          type="search"
          defaultValue="Ahmed Hassan"
          helper="Helper text"
          disabled
        />
      </DevItem>
      <DevItem name="Text Area" node="2009:879" className="grid grid-cols-3">
        <TextArea label="Label" placeholder="Write clinical notes…" helper="Helper text" />
        <TextArea
          label="Label"
          defaultValue="Patient reports pain in the left wrist after a fall."
          helper="Helper text"
        />
        <TextArea
          label="Label"
          defaultValue="Patient reports pain in the left wrist after a fall."
          error="This field is required."
        />
        <TextArea
          label="Label"
          defaultValue="Patient reports pain in the left wrist after a fall."
          helper="Helper text"
          disabled
        />
        <TextArea
          label="Label"
          defaultValue="Patient reports pain in the left wrist after a fall."
          helper="Helper text"
          readOnly
        />
      </DevItem>
      <DevItem name="Select / Date" node="2009:989" className="grid grid-cols-3">
        <Select
          label="Label"
          placeholder="Select role"
          helper="Helper text"
          options={roles}
          value={role}
          onChange={setRole}
        />
        <Select label="Label" options={roles} value="doctor" error="This field is required." />
        <Select label="Label" options={roles} value="doctor" helper="Helper text" disabled />
        <DateInput label="Label" helper="Helper text" />
        <DateInput label="Label" value={date} onChange={setDate} error="This field is required." />
        <DateInput label="Label" value="2026-03-12" helper="Helper text" disabled />
      </DevItem>
      <DevItem name="Dropdown Menu / Option" node="2009:1002">
        <DropdownMenu className="w-80">
          <DropdownOption>Receptionist</DropdownOption>
          <DropdownOption active>Radiology Technician (hover)</DropdownOption>
          <DropdownOption selected>Doctor</DropdownOption>
          <DropdownOption disabled>Admin</DropdownOption>
        </DropdownMenu>
      </DevItem>
      <DevItem name="Checkbox · Radio Button · Switch" node="2009:1068 · 2009:1098 · 4024:3145">
        <div className="flex flex-col gap-4">
          <Checkbox label="Label" />
          <Checkbox
            label="Label"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          <Checkbox label="Label" indeterminate />
          <Checkbox label="Label" disabled />
          <Checkbox label="Label" checked disabled readOnly />
        </div>
        <div className="flex flex-col gap-4">
          <RadioButton
            name="dev-radio"
            label="Label"
            checked={radio === 'off'}
            onChange={() => setRadio('off')}
          />
          <RadioButton
            name="dev-radio"
            label="Label"
            checked={radio === 'on'}
            onChange={() => setRadio('on')}
          />
          <RadioButton label="Label" disabled />
          <RadioButton label="Label" checked disabled readOnly />
        </div>
        <div className="flex flex-col gap-4">
          <Switch checked={on} onCheckedChange={setOn} label="Example switch" />
          <Switch checked={false} label="Off switch" />
        </div>
      </DevItem>
    </DevSection>
  )
}
