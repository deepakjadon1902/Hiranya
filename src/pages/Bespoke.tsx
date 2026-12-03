import { useRef, useState } from 'react'
import { Check, ImagePlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DisplayHeading, ImageDepth, Photograph } from '../components/Common'
import { useShop } from '../shop'
import { useCommerce } from '../commerce'

const schema = z.object({
  category: z.string().min(1, 'Choose a jewellery category.'), metal: z.string().min(1, 'Choose a metal.'), purity: z.string().min(1, 'Choose a purity.'),
  stone: z.string().min(1, 'Choose a stone preference.'), budget: z.string().min(1, 'Choose a budget.'), size: z.string(),
  occasion: z.string().min(1, 'Choose an occasion.'), style: z.string().min(1, 'Choose a design direction.'), message: z.string().max(1200),
  contact: z.enum(['Email', 'Phone']), email: z.string(), phone: z.string(),
}).superRefine((data, context) => {
  if (data.contact === 'Email' && !z.email().safeParse(data.email).success) context.addIssue({ code: 'custom', path: ['email'], message: 'Enter an example email address.' })
  if (data.contact === 'Phone' && !/^[+\d ().-]{6,24}$/.test(data.phone)) context.addIssue({ code: 'custom', path: ['phone'], message: 'Enter an example phone number.' })
})
type CustomValues = z.infer<typeof schema>
const customSteps = [
  { label: 'Your piece', fields: ['category', 'metal', 'purity', 'stone', 'budget'] },
  { label: 'Your inspiration', fields: ['size', 'occasion', 'style', 'message'] },
  { label: 'Review request', fields: ['contact', 'email', 'phone'] },
] satisfies { label: string; fields: FieldPath<CustomValues>[] }[]
const purityChoices: Record<string, string[]> = { Gold: ['24K', '22K', '18K', '14K'], Silver: ['925', '999'], Platinum: ['950', '999'] }

export default function Bespoke() {
  const [step, setStep] = useState(0)
  const [file, setFile] = useState<{ name: string; url: string } | null>(null)
  const [fileError, setFileError] = useState('')
  const [reference, setReference] = useState('')
  const [requestError, setRequestError] = useState('')
  const submittedRequest = useRef(false)
  const { recordRequest } = useCommerce()
  const { money, preferences } = useShop()
  const { register, watch, setValue, trigger, getValues, formState: { errors } } = useForm<CustomValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: '', metal: 'Gold', purity: '', stone: '', budget: '', size: '', occasion: '', style: '', message: '', contact: 'Email', email: '', phone: '' },
  })
  const metal = watch('metal')
  const contact = watch('contact')
  function select(name: FieldPath<CustomValues>, label: string, options: string[], update?: () => void) {
    return <div className="field"><label htmlFor={`custom-${name}`}>{label}</label><select id={`custom-${name}`} {...register(name, { onChange: update })} aria-invalid={Boolean(errors[name])}>
      <option value="">Select</option>{options.map(value => <option key={value}>{value}</option>)}
    </select>{errors[name] && <span className="field-error">{errors[name]?.message}</span>}</div>
  }
  function input(name: FieldPath<CustomValues>, label: string, type = 'text', placeholder?: string) {
    return <div className="field"><label htmlFor={`custom-${name}`}>{label}</label><input id={`custom-${name}`} type={type} placeholder={placeholder} {...register(name)} aria-invalid={Boolean(errors[name])} />{errors[name] && <span className="field-error">{errors[name]?.message}</span>}</div>
  }
  async function next() {
    if (!await trigger(step === 2 ? undefined : customSteps[step].fields, { shouldFocus: true })) return
    if (step < 2) { setStep(step + 1); return }
    if (submittedRequest.current) return
    submittedRequest.current = true
    const values = getValues()
    const submitted = recordRequest({
      kind: 'Bespoke', name: 'Private consultation', contact: values.contact === 'Email' ? values.email : values.phone,
      summary: [
        `${values.category} · ${values.purity} ${values.metal} · ${values.stone}`,
        `${values.style} · ${values.occasion} · ${values.budget}`, values.size, values.message,
      ].filter(Boolean).join('\n'),
    })
    if (submitted.ok) setReference(submitted.value.id)
    else { submittedRequest.current = false; setRequestError(submitted.error) }
  }
  const summary = getValues()
  return <><section className="bespoke-hero"><ImageDepth className="feature-media"><Photograph file="atelier-velvet.webp" mobile="atelier-velvet-small.webp" alt="A gold ring, sketches and tools at the jeweller’s bench" priority /></ImageDepth><div className="feature-copy"><p className="eyebrow">The private atelier</p><DisplayHeading>Your vision.<br /><em>Our craft.</em></DisplayHeading><p>Design a piece around a stone you love, an heirloom you wear, or an occasion you want to remember.</p><a href="#consultation" className="button champagne">Begin your consultation</a></div></section>
    {reference ? <section id="consultation" className="section-shell confirmation"><Check size={40} strokeWidth={1.3} /><p className="eyebrow">Demo consultation · {reference}</p><h2>Your design brief is ready</h2><p>In the full experience, the atelier would use this brief to prepare a first conversation about your piece.</p><p>{summary.category} · {summary.purity} {summary.metal.toLowerCase()} · {summary.style}</p><Link className="button primary" to="/collections">Explore collections</Link></section>
      : <section className="section-shell consultation-shell" id="consultation">
        <div><p className="eyebrow">Bespoke design consultation</p><h2>Tell us what you imagine</h2><p>Choose the materials, a direction and the story behind your piece. This consultation is a simulation. Use example contact details.</p><ol className="bespoke-steps">{customSteps.map((item, index) => <li key={item.label} aria-current={step === index ? 'step' : undefined}><span>{index + 1}</span>{item.label}</li>)}</ol></div>
        <form className="field-stack consultation-form" noValidate onSubmit={event => { event.preventDefault(); void next() }}>
          <h3>{customSteps[step].label}</h3>
          {step === 0 && <>
            {select('category', 'Jewellery category', ['Ring', 'Necklace', 'Bracelet', 'Earrings', 'Other'])}
            <div className="form-grid">{select('metal', 'Precious metal', Object.keys(purityChoices), () => setValue('purity', ''))}{select('purity', 'Purity', purityChoices[metal] ?? [])}</div>
            {select('stone', 'Diamond or gemstone preference', ['Natural diamond', 'Lab-grown diamond', 'Emerald', 'Sapphire', 'Ruby', 'No stone', 'I’d like advice'])}
            {select('budget', `Indicative budget (${preferences.currency})`, [`Under ${money(1500)}`, `${money(1500)}–${money(4000)}`, `${money(4000)}–${money(10000)}`, `Above ${money(10000)}`])}
          </>}
          {step === 1 && <>
            <div className="form-grid">{select('occasion', 'Occasion', ['Engagement', 'Wedding', 'Anniversary', 'Milestone', 'Everyday wear', 'Other'])}{select('style', 'Preferred design', ['Classic', 'Sculptural', 'Minimal', 'Vintage-inspired', 'Rework an heirloom', 'Open to direction'])}</div>
            {input('size', 'Size or measurements (optional)', 'text', 'e.g. EU 53 or 17 cm')}
            <div className="field"><label htmlFor="custom-message">Personal message (optional)</label><textarea id="custom-message" rows={4} maxLength={1200} {...register('message')} placeholder="Tell the atelier about your inspiration." /></div>
            <div className="reference-file"><label htmlFor="custom-reference"><ImagePlus size={21} /> Inspiration image (optional)</label><input id="custom-reference" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
              const image = event.target.files?.[0]
              if (!image) return
              if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 5_000_000) {
                setFileError('Choose a JPEG, PNG or WebP image under 5 MB.'); event.target.value = ''; return
              }
              const reader = new FileReader()
              reader.onload = () => { setFile({ name: image.name, url: String(reader.result) }); setFileError('') }
              reader.onerror = () => setFileError('This file could not be opened. Choose another image.')
              reader.readAsDataURL(image)
            }} /><p className="small">JPEG, PNG or WebP · Up to 5 MB · Local preview</p>
              {fileError && <p role="alert" className="field-error">{fileError}</p>}
              {file && <div className="file-preview"><img src={file.url} alt="Your reference preview" /><span>{file.name}</span><button className="text-link" type="button" onClick={() => setFile(null)}>Remove</button></div>}
            </div>
          </>}
          {step === 2 && <><dl className="spec-list"><div><dt>Piece</dt><dd>{summary.category} · {summary.purity} {summary.metal}</dd></div><div><dt>Stone</dt><dd>{summary.stone}</dd></div><div><dt>Budget</dt><dd>{summary.budget}</dd></div><div><dt>Design</dt><dd>{summary.style} · {summary.occasion}</dd></div>
            {summary.size && <div><dt>Measurements</dt><dd>{summary.size}</dd></div>}{summary.message && <div><dt>Message</dt><dd>{summary.message}</dd></div>}{file && <div><dt>Reference image</dt><dd>{file.name}</dd></div>}</dl>
            {select('contact', 'Preferred contact method', ['Email', 'Phone'])}
            {contact === 'Phone' ? input('phone', 'Example phone number', 'tel', '+1 555 010 0200') : input('email', 'Example email address', 'email', 'alex@example.com')}
          </>}
          {requestError && <p className="field-error" role="alert">{requestError}</p>}
          <div className="checkout-actions">{step > 0 && <button className="button outline" type="button" onClick={() => setStep(step - 1)}>Back</button>}<button className="button primary" type="submit">{step === 2 ? 'Complete demo consultation' : 'Continue'}</button></div>
        </form>
      </section>}
  </>
}
