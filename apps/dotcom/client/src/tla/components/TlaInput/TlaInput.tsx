import * as React from 'react'
import classNames from 'classnames'

/**
 * Props for {@link TlaInput}.
 *
 * This is a thin wrapper around a native `<input>` or `<textarea>` that
 * standardizes the form-control behavior used across the dotcom client
 * (focus / blur / change / composition handling, label + className
 * passthrough, optional read-only-with-select-on-focus behavior, etc.).
 *
 * Use `as="textarea"` to render a multi-line text area instead of a
 * single-line input.
 *
 * @public
 */
export interface TlaInputProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
	/** Optional class name applied to the underlying control. */
	className?: string
	/** Render as a `<textarea>` instead of an `<input>`. */
	as?: 'input' | 'textarea'
	/**
	 * If `true`, the entire contents of the field will be selected when
	 * the user focuses it. This is useful for read-only fields that
	 * contain a value the user is expected to copy (for example, an
	 * invite link).
	 */
	selectOnFocus?: boolean
	/** Forwarded ref to the underlying control. */
	ref?: React.Ref<HTMLInputElement | HTMLTextAreaElement>
}

/**
 * General-purpose text input / textarea used across the dotcom client.
 *
 * Prefer this component over raw `<input>` / `<textarea>` elements when
 * you need a styled, accessible form control. It mirrors the API of the
 * native controls so any standard HTML attribute (`name`, `required`,
 * `type`, `inputMode`, `placeholder`, `aria-*`, …) can be passed through.
 *
 * @example
 * ```tsx
 * <TlaInput
 *   name="identifier"
 *   type="email"
 *   required
 *   value={state.identifier}
 *   onChange={(e) => setState((s) => ({ ...s, identifier: e.target.value }))}
 * />
 * ```
 *
 * @example
 * ```tsx
 * <TlaInput
 *   as="textarea"
 *   placeholder="Tell us what happened"
 *   onChange={(e) => setDescription(e.currentTarget.value)}
 * />
 * ```
 *
 * @public
 */
export const TlaInput = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, TlaInputProps>(
	function TlaInput(
		{
			className,
			as = 'input',
			selectOnFocus = false,
			onFocus,
			onBlur,
			onChange,
			...rest
		},
		ref
	) {
		const rLocalRef = React.useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)

		// Combine the local ref with the forwarded ref so callers can
		// still grab the underlying DOM node while we can also focus it.
		const setRefs = React.useCallback(
			(node: HTMLInputElement | HTMLTextAreaElement | null) => {
				rLocalRef.current = node
				if (typeof ref === 'function') {
					ref(node)
				} else if (ref) {
					;(ref as React.MutableRefObject<HTMLInputElement | HTMLTextAreaElement | null>).current =
						node
				}
			},
			[ref]
		)

		const handleFocus = React.useCallback(
			(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				if (selectOnFocus) {
					const elm = e.currentTarget
					// Defer to the next frame so iOS / Android have a chance
					// to settle the focus state before we try to select.
					requestAnimationFrame(() => {
						try {
							elm.select()
						} catch {
							// Some browsers (older Safari on certain input types)
							// throw on select() — ignore silently.
						}
					})
				}
				onFocus?.(e as React.FocusEvent<HTMLInputElement>)
			},
			[onFocus, selectOnFocus]
		)

		const handleBlur = React.useCallback(
			(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				onBlur?.(e as React.FocusEvent<HTMLInputElement>)
			},
			[onBlur]
		)

		const handleChange = React.useCallback(
			(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				onChange?.(e as React.ChangeEvent<HTMLInputElement>)
			},
			[onChange]
		)

		if (as === 'textarea') {
			return (
				<textarea
					{...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
					ref={setRefs}
					className={classNames('tla-input', 'tla-input--textarea', className)}
					onFocus={handleFocus}
					onBlur={handleBlur}
					onChange={handleChange}
				/>
			)
		}

		return (
			<input
				{...rest}
				ref={setRefs as React.Ref<HTMLInputElement>}
				className={classNames('tla-input', 'tla-input--input', className)}
				onFocus={handleFocus}
				onBlur={handleBlur}
				onChange={handleChange}
			/>
		)
	}
)