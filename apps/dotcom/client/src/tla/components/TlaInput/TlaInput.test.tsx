import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TlaInput } from './TlaInput'

function noop() {}

describe('TlaInput', () => {
	it('renders a single-line input by default', () => {
		render(<TlaInput aria-label="email" onChange={noop} />)
		const input = screen.getByLabelText('email')
		expect(input.tagName).toBe('INPUT')
	})

	it('renders a textarea when as="textarea"', () => {
		render(<TlaInput as="textarea" aria-label="message" onChange={noop} />)
		const ta = screen.getByLabelText('message')
		expect(ta.tagName).toBe('TEXTAREA')
	})

	it('forwards standard input props (name, type, required)', () => {
		render(
			<TlaInput
				aria-label="identifier"
				name="identifier"
				type="email"
				required
				onChange={noop}
			/>
		)
		const input = screen.getByLabelText('identifier') as HTMLInputElement
		expect(input.name).toBe('identifier')
		expect(input.type).toBe('email')
		expect(input.required).toBe(true)
	})

	it('applies a base className plus the user-provided one', () => {
		render(
			<TlaInput aria-label="x" className="my-class" onChange={noop} />
		)
		const input = screen.getByLabelText('x')
		expect(input.className).toMatch(/tla-input/)
		expect(input.className).toMatch(/my-class/)
	})

	it('does not auto-select on focus by default', async () => {
		const user = userEvent.setup()
		render(
			<TlaInput aria-label="code" defaultValue="ABCDE" onChange={noop} />
		)
		const input = screen.getByLabelText('code') as HTMLInputElement
		await user.click(input)
		// selectionStart/selectionEnd remain at 0 because auto-select was off
		expect(input.selectionStart).toBe(0)
		expect(input.selectionEnd).toBe(0)
	})

	it('selects all text on focus when selectOnFocus is true', async () => {
		const user = userEvent.setup()
		render(
			<TlaInput
				aria-label="code"
				defaultValue="ABCDE"
				selectOnFocus
				onChange={noop}
			/>
		)
		const input = screen.getByLabelText('code') as HTMLInputElement
		await user.click(input)
		// requestAnimationFrame is async — wait for it
		await new Promise((r) => requestAnimationFrame(() => r(null)))
		expect(input.selectionStart).toBe(0)
		expect(input.selectionEnd).toBe('ABCDE'.length)
	})

	it('calls onChange with the native event', async () => {
		const onChange = vi.fn()
		const user = userEvent.setup()
		render(<TlaInput aria-label="email" onChange={onChange} />)
		const input = screen.getByLabelText('email')
		await user.type(input, 'a')
		expect(onChange).toHaveBeenCalled()
		const event = onChange.mock.calls[0][0] as React.ChangeEvent<HTMLInputElement>
		expect(event.target.value).toBe('a')
	})

	it('forwards a ref to the underlying DOM node', () => {
		let captured: HTMLInputElement | HTMLTextAreaElement | null = null
		render(
			<TlaInput
				aria-label="ref-test"
				ref={(node) => {
					captured = node
				}}
				onChange={noop}
			/>
		)
		expect(captured).not.toBeNull()
		expect(captured!.tagName).toBe('INPUT')
	})

	it('honours the readOnly prop', () => {
		render(<TlaInput aria-label="ro" readOnly onChange={noop} />)
		const input = screen.getByLabelText('ro') as HTMLInputElement
		expect(input.readOnly).toBe(true)
	})
})