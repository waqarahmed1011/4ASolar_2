// Step-by-step request forms. One definition drives the on-screen form, the review step and the
// Netlify registration in public/__forms.html.
// After changing a field here, run: node scripts/sync-forms.mjs
// (Keep this file free of "@/..." imports so that script can load it directly.)

export interface When {
  field: string;
  in: string[];
}

interface Base {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  when?: When;
}

export interface TextField extends Base {
  kind: "text";
  input?: "text" | "tel" | "email" | "zip" | "money";
  autoComplete?: string;
  placeholder?: string;
  /** Columns out of 6 on wider screens. */
  span?: 2 | 3 | 6;
}

export interface SelectField extends Base {
  kind: "select";
  options: string[];
  autoComplete?: string;
  span?: 2 | 3 | 6;
}

export interface ChoiceField extends Base {
  kind: "choice";
  options: string[];
  /** Cards for longer answers, chips for short ones. */
  look?: "cards" | "chips";
}

export interface AreaField extends Base {
  kind: "area";
  placeholder?: string;
}

/** Up to `max` files, sent as `${name}-1`, `${name}-2`… */
export interface FilesField extends Base {
  kind: "files";
  max: number;
}

/** Named photo slots, so each picture arrives labelled. */
export interface PhotosField extends Base {
  kind: "photos";
  slots: { name: string; label: string; hint: string }[];
}

export interface NoteField {
  kind: "note";
  name: string;
  text: string;
  when?: When;
}

export interface CheckField extends Base {
  kind: "check";
}

export type Field =
  | TextField
  | SelectField
  | ChoiceField
  | AreaField
  | FilesField
  | PhotosField
  | NoteField
  | CheckField;

export interface FormStep {
  title: string;
  intro?: string;
  fields: Field[];
}

export interface FormDef {
  /** Netlify form name. */
  name: string;
  heading: string;
  blurb: string;
  /** Email subject line; the sender's name and city are added after it. */
  subject: string;
  submit: string;
  steps: FormStep[];
  /** Shown on the review step. */
  confirm: CheckField[];
  thanks: { body: string; next: { title: string; body: string }[] };
}

const YES_NO_UNSURE = ["Yes", "No", "Unsure"];
const YES_NO_NOTSURE = ["Yes", "No", "Not sure"];
export const STATE_OPTIONS = ["IL", "WI", "IN", "MI", "Other"];

const contactFields = (middle = false): Field[] => [
  { kind: "text", name: "first-name", label: "First name", required: true, autoComplete: "given-name", span: middle ? 2 : 3 },
  ...(middle ? [{ kind: "text", name: "middle-name", label: "Middle name", autoComplete: "additional-name", span: 2 } as const] : []),
  { kind: "text", name: "last-name", label: "Last name", required: true, autoComplete: "family-name", span: middle ? 2 : 3 },
  { kind: "text", name: "phone", label: "Phone", required: true, input: "tel", autoComplete: "tel", span: 3 },
  { kind: "text", name: "email", label: "Email", required: true, input: "email", autoComplete: "email", span: 3 },
];

const addressFields: Field[] = [
  { kind: "text", name: "street", label: "Street address", required: true, autoComplete: "address-line1", span: 6 },
  { kind: "text", name: "street-2", label: "Unit, suite or floor", autoComplete: "address-line2", span: 6 },
  { kind: "text", name: "city", label: "City", required: true, autoComplete: "address-level2", span: 2 },
  { kind: "select", name: "state", label: "State", required: true, options: STATE_OPTIONS, span: 2 },
  { kind: "text", name: "zip", label: "ZIP code", required: true, input: "zip", autoComplete: "postal-code", span: 2 },
];

export const FORMS = {
  quote: {
    name: "quote-request",
    heading: "Solar install request",
    blurb: "Answer a few quick questions and attach a recent electric bill if you have one. An engineer reviews every request.",
    subject: "New quote request",
    submit: "Request my quote",
    steps: [
      {
        title: "What are you planning?",
        fields: [
          { kind: "choice", name: "project-type", label: "Project type", required: true, options: ["Single-Family Home", "Multi-Family Home", "Business", "Other"] },
          { kind: "text", name: "company", label: "Company name", autoComplete: "organization", span: 6, when: { field: "project-type", in: ["Multi-Family Home", "Business", "Other"] } },
          { kind: "choice", name: "financing", label: "How do you plan to finance your project?", required: true, look: "chips", options: ["Cash", "Finance", "Lease", "Unsure"] },
        ],
      },
      {
        title: "Where is the project?",
        intro: "We use the address to look at your roof by satellite before we call.",
        fields: addressFields,
      },
      {
        title: "How much power do you use?",
        intro: "Both are optional, but a bill lets us size your system from real usage.",
        fields: [
          { kind: "text", name: "monthly-bill", label: "Average monthly electric bill", input: "money", placeholder: "150", span: 3 },
          { kind: "files", name: "energy-bill", label: "Upload an energy bill", hint: "A photo or PDF of a recent bill. All pages help.", max: 5 },
          { kind: "area", name: "message", label: "Anything else we should know?", placeholder: "Roof age, shading, outages, EV plans…" },
        ],
      },
      {
        title: "How can we reach you?",
        fields: [
          ...contactFields(),
          { kind: "choice", name: "heard-about-us", label: "How did you hear about us?", required: true, look: "chips", options: ["Referral", "Google", "Energy Sage", "LinkedIn", "Facebook", "Instagram", "Trade Show", "Other"] },
        ],
      },
    ],
    confirm: [],
    thanks: {
      body: "We'll reach out within one business day to talk through your project.",
      next: [
        { title: "We study your roof and usage", body: "We check your roof by satellite and work out what size system your bills support." },
        { title: "We call you", body: "A short conversation about your goals, with straight answers and no sales script." },
        { title: "You get a design and a quote", body: "Including the incentives you qualify for. Take all the time you need to decide." },
      ],
    },
  },

  service: {
    name: "service-request",
    heading: "Service request",
    blurb: "Tell us what your system is doing and we'll help you get it resolved. We work on systems from any installer.",
    subject: "New service request",
    submit: "Send my request",
    steps: [
      {
        title: "What's going on?",
        fields: [
          { kind: "choice", name: "issue-type", label: "Type of issue", required: true, options: ["No Communication", "Error Alert Codes", "Production Issue", "Physical Damage", "Roof Leak", "Battery Issue", "Other"] },
          { kind: "note", name: "safety", text: "See smoke, sparks or smell burning? Stay away from the equipment and call 911 first.", when: { field: "issue-type", in: ["Physical Damage", "Battery Issue", "Error Alert Codes"] } },
          { kind: "text", name: "error-code", label: "Error code or message", placeholder: "As shown on the inverter or in the app", span: 6, when: { field: "issue-type", in: ["Error Alert Codes"] } },
        ],
      },
      {
        title: "About your system",
        fields: [
          { kind: "choice", name: "system-type", label: "System type", required: true, look: "chips", options: ["Solar PV", "Solar Thermal", "Unsure"] },
          { kind: "choice", name: "inverter-brand", label: "Inverter brand", look: "chips", options: ["SolarEdge", "Enphase", "SMA", "Other", "Unsure"] },
          { kind: "choice", name: "existing-customer", label: "Are you an existing 4A Solar customer?", required: true, look: "chips", options: YES_NO_UNSURE },
          { kind: "area", name: "message", label: "Comments or additional info", placeholder: "When it started, what you've tried, what the app shows…" },
          { kind: "files", name: "photo", label: "Add photos or screenshots", hint: "The inverter screen, the app, or any damage you can see from the ground.", max: 5 },
        ],
      },
      { title: "Where is the system?", fields: addressFields },
      { title: "How can we reach you?", fields: contactFields() },
    ],
    confirm: [],
    thanks: {
      body: "Our team will review your request and contact you within one business day.",
      next: [
        { title: "We review the details", body: "Your answers and photos tell us which parts and tools to plan for." },
        { title: "We call you", body: "Some issues can be sorted out over the phone. If not, we set a visit." },
        { title: "We diagnose and repair", body: "You'll know what's wrong and what it takes to fix it before any work starts." },
      ],
    },
  },

  ev: {
    name: "ev-charging-request",
    heading: "EV charging request",
    blurb: "Tell us about your EV, installation location and electrical setup, and upload photos for an accurate estimate.",
    subject: "New EV charging request",
    submit: "Send my request",
    steps: [
      {
        title: "Your project",
        fields: [
          { kind: "choice", name: "project", label: "Which best describes your project?", required: true, options: ["New Level 2 charging outlet installed", "Have an outlet but would like it evaluated", "Not sure what I need and would like guidance"] },
          { kind: "choice", name: "owns-ev", label: "Do you currently own an electric vehicle (EV)?", required: true, look: "chips", options: ["Yes", "No", "Planning to purchase one", "Still researching"] },
          { kind: "choice", name: "has-charger", label: "Do you already have an EV charger?", required: true, look: "chips", options: ["Yes", "No", "Planning to purchase one", "Not sure yet"] },
          { kind: "choice", name: "mount-charger", label: "Would you like us to mount your charger after the outlet is installed?", required: true, look: "chips", options: ["Yes", "No", "Maybe, more info"] },
        ],
      },
      {
        title: "Installation location",
        fields: [
          { kind: "choice", name: "charger-location", label: "Where would you like the charging outlet installed?", required: true, look: "chips", options: ["Attached garage", "Detached garage", "Carport", "Driveway", "Exterior wall", "Other"] },
          { kind: "choice", name: "distance-to-panel", label: "About how far is that from your main electrical panel?", required: true, look: "chips", options: ["Under 10 ft", "10–25 ft", "25–50 ft", "Over 50 ft", "Not sure"] },
          { kind: "choice", name: "panel-location", label: "Where is your electrical panel?", required: true, look: "chips", options: ["Basement", "Attached garage", "Detached garage", "Utility room", "Exterior", "Other"] },
          { kind: "choice", name: "area-finish", label: "Is the installation area finished?", hint: "Finished means drywall or paneling covers the walls.", required: true, look: "chips", options: ["Finished", "Unfinished", "Not sure"] },
        ],
      },
      {
        title: "Your electrical system",
        intro: "Answer what you know and skip the rest. We'll check it all before any work.",
        fields: [
          { kind: "choice", name: "service-size", label: "Main electrical service size", hint: "Usually printed on the large main breaker.", look: "chips", options: ["100 Amp", "200 Amp", "I don't know", "Other"] },
          { kind: "choice", name: "breaker-space", label: "Does your panel have open breaker space?", look: "chips", options: YES_NO_NOTSURE },
          { kind: "choice", name: "panel-upgraded", label: "Has your panel ever been upgraded?", look: "chips", options: YES_NO_NOTSURE },
          { kind: "choice", name: "upgrade-advised", label: "Have you been told your service or panel may need an upgrade?", look: "chips", options: YES_NO_NOTSURE },
          { kind: "choice", name: "has-subpanel", label: "Is there already a panel or subpanel in the garage or charging location?", look: "chips", options: YES_NO_NOTSURE },
          { kind: "choice", name: "evaluate-subpanel", label: "Should we look at adding a subpanel as part of this project?", look: "chips", options: ["Yes", "No", "Not sure, want recommendation"] },
        ],
      },
      {
        title: "Photos",
        intro: "Photos help us give a more accurate estimate and may save you a first site visit. Add the ones you can.",
        fields: [
          {
            kind: "photos",
            name: "photos",
            label: "Photos",
            slots: [
              { name: "photo-main-panel-closed", label: "Main panel, door closed", hint: "The whole panel" },
              { name: "photo-main-panel-open", label: "Main panel, door open", hint: "So we can read the breakers" },
              { name: "photo-subpanel-closed", label: "Garage panel or subpanel, closed", hint: "If you have one" },
              { name: "photo-subpanel-open", label: "Garage panel or subpanel, open", hint: "If you have one" },
              { name: "photo-meter", label: "Electrical meter", hint: "Usually on an outside wall" },
              { name: "photo-charging-location", label: "Where the charger would go", hint: "The wall or spot you have in mind" },
              { name: "photo-garage-interior", label: "Garage interior", hint: "A wide shot from the door" },
              { name: "photo-route", label: "Path from panel to charger", hint: "If it's practical to show" },
            ],
          },
          { kind: "area", name: "message", label: "Leave a message", placeholder: "Your EV or charger model, or anything else that helps" },
        ],
      },
      { title: "Where is the property?", fields: addressFields },
      {
        title: "How can we reach you?",
        fields: [
          ...contactFields(true),
          { kind: "choice", name: "preferred-contact", label: "Preferred method of contact", required: true, look: "chips", options: ["Phone call", "Email"] },
        ],
      },
    ],
    confirm: [],
    thanks: {
      body: "We'll review your setup and get back to you within one business day.",
      next: [
        { title: "We review your setup", body: "We check your panel, the distance and the route from your answers and photos." },
        { title: "We call with questions", body: "If photos can't tell us enough, we arrange a short site visit." },
        { title: "You get an estimate", body: "Covering the circuit, the outlet or charger, and any panel work it needs." },
      ],
    },
  },

  removal: {
    name: "removal-reinstall-request",
    heading: "Removal & reinstallation request",
    blurb: "Tell us about your panels and your roofing plans. Complete details and documents help us quote faster.",
    subject: "New removal & reinstallation request",
    submit: "Send my request",
    steps: [
      {
        title: "What do you need?",
        fields: [
          { kind: "choice", name: "request-type", label: "What best describes your request?", options: ["Re-Roofing With Existing Solar System", "Already Removed, Need Reinstallation", "Planning Ahead (Quote Only)", "Other"] },
          { kind: "choice", name: "existing-customer", label: "Are you an existing 4A Solar customer?", look: "chips", options: YES_NO_UNSURE },
        ],
      },
      {
        title: "Your roofing plans",
        fields: [
          { kind: "choice", name: "roofing-timeline", label: "Roofing timeline", look: "chips", options: ["ASAP (0–1 Month)", "1–3 Months", "3–6 Months", "6+ Months", "Not Scheduled Yet", "Other"] },
          { kind: "choice", name: "roofer-selected", label: "Do you have a roofing contractor selected?", look: "chips", options: ["Yes", "No", "N/A"] },
          { kind: "area", name: "message", label: "Anything else we should know about your project?", placeholder: "Number of panels, who installed them, current problems…" },
          { kind: "files", name: "document", label: "Add photos or documents", hint: "Roof photos, the roofer's estimate or your original solar plans.", max: 5 },
        ],
      },
      { title: "Where is the system?", fields: addressFields },
      { title: "How can we reach you?", fields: contactFields() },
    ],
    confirm: [],
    thanks: {
      body: "Our team will review your request and follow up within one business day.",
      next: [
        { title: "We review your system", body: "Panel count, mounting and roof type set the scope of the work." },
        { title: "We line up with your roofer", body: "We plan removal and reinstallation around the roofing dates to keep downtime short." },
        { title: "You get a clear quote", body: "Covering removal, storage, reinstallation and testing." },
      ],
    },
  },

  referral: {
    name: "referral",
    heading: "Make a referral",
    blurb: "Two short steps. We'll follow up with the person you refer and make sure you get the credit.",
    subject: "New referral",
    submit: "Make Referral",
    steps: [
      {
        title: "Your information",
        intro: "So we know who to send the $500 check to.",
        fields: [
          { kind: "text", name: "name", label: "Name", required: true, autoComplete: "name", span: 6 },
          { kind: "text", name: "email", label: "Email", required: true, input: "email", autoComplete: "email", span: 3 },
          { kind: "text", name: "phone", label: "Phone", required: true, input: "tel", autoComplete: "tel", span: 3 },
        ],
      },
      {
        title: "Person you are referring",
        fields: [
          { kind: "text", name: "friend-name", label: "Their name", required: true, autoComplete: "off", span: 6 },
          { kind: "text", name: "friend-email", label: "Their email", required: true, input: "email", autoComplete: "off", span: 3 },
          { kind: "text", name: "friend-phone", label: "Their phone", required: true, input: "tel", autoComplete: "off", span: 3 },
          { kind: "text", name: "friend-street", label: "Street address, if known", autoComplete: "off", span: 6 },
          { kind: "text", name: "friend-city", label: "City", required: true, autoComplete: "off", span: 3 },
          { kind: "select", name: "friend-state", label: "State", required: true, options: STATE_OPTIONS, span: 3 },
        ],
      },
    ],
    confirm: [
      {
        kind: "check",
        name: "friend-agreed",
        required: true,
        label: "This person knows I'm sharing their details and is happy for 4A Solar to contact them.",
      },
    ],
    thanks: {
      body: "Thanks for spreading the word. Your referral is on record under your name.",
      next: [
        { title: "We contact them", body: "Our team follows up directly with the person you referred." },
        { title: "They go solar with us", body: "We design and install their system." },
        { title: "We mail your check", body: "$500 once their system is installed and paid in full." },
      ],
    },
  },
} satisfies Record<string, FormDef>;

export type FormKey = keyof typeof FORMS;

/** Every Netlify field a form can send, in order. */
export function netlifyFields(def: FormDef): { name: string; type: "text" | "textarea" | "file" }[] {
  const out: { name: string; type: "text" | "textarea" | "file" }[] = [];
  for (const f of [...def.steps.flatMap((s) => s.fields), ...def.confirm]) {
    if (f.kind === "note") continue;
    if (f.kind === "files") for (let i = 1; i <= f.max; i++) out.push({ name: `${f.name}-${i}`, type: "file" });
    else if (f.kind === "photos") for (const s of f.slots) out.push({ name: s.name, type: "file" });
    else out.push({ name: f.name, type: f.kind === "area" ? "textarea" : "text" });
  }
  return out;
}
