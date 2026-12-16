# How to view your website analytics

For 4A Solar. Setup takes about 20 minutes, once. After that, a five-minute check each month is enough.

The website is already built to report visits, calls, form requests and more. It needs a free Google Analytics account to send them to. Nothing is recorded in Google Analytics until Part 1 is done, and it can't look back at visits from before that.

## The short version

| You want to know | Where to look |
|---|---|
| Is anyone on the site right now? | Google Analytics: **Reports > Realtime** |
| How do people find us? | **Reports > Acquisition > Traffic acquisition** |
| Which pages do they read? | **Reports > Engagement > Pages and screens** |
| Which pages bring in requests? | The same report, **Key events** column |
| Where did this one customer come from? | The bottom of their form email (Part 5) |

## Part 1. Set it up (once)

### Create the account

1. Go to **analytics.google.com** and sign in with a Google account the business will keep, not an employee's personal one.
2. Click **Start measuring**. If the account already has Analytics, click **Admin > Create > Account** instead.
3. Account name: `4A Solar`. Click **Next**.
4. Property name: `4A Solar website`. Time zone: **United States, Chicago**. Currency: **US Dollar**. Click **Next**.
5. Answer the questions about your business and click **Create**. Accept the terms if you agree to them.

### Connect the website

1. When asked where to collect data, choose **Web**. You can also find this under **Admin > Data streams > Add stream > Web**.
2. Enter the address `4asolar.com` and the name `4A Solar website`. Click **Create stream**.
3. Copy the **Measurement ID**. It starts with `G-`.
4. If Google offers code to paste into the website, skip it. The site already has it.

### Change one setting so visits aren't counted twice

The website reports every page change itself. Google can also do this, and having both on can double your page numbers.

1. Go to **Admin > Data streams** and click the website's stream.
2. Next to **Enhanced measurement**, click the gear icon.
3. Under **Page views**, open the advanced settings and turn **off** the option about browser history events. Leave the main Page views option as it is.
4. Save.

### Add the ID to the website

1. Sign in to **Netlify** and open the 4A Solar project.
2. Open the project's **environment variables** settings.
3. Add a variable with the key `NEXT_PUBLIC_GA_ID` and your `G-` ID as the value.
4. Go to **Deploys** and start a new deploy. The ID only takes effect after the site is deployed again.

## Part 2. Check that it works

1. Open 4asolar.com on your phone and visit two or three pages.
2. In Google Analytics, open **Reports > Realtime**. You should see at least one active user within a minute or so.

**Nothing there?** Turn off any ad blocker, check the ID for typos, and confirm the site was deployed after the ID was added. Realtime updates quickly. The other reports can take a day or two to fill in.

## Part 3. Count requests as "key events"

A key event is Google's name for an action that matters to the business. The most important one here is `generate_lead`. The website sends it each time a form goes through.

1. Send one test request through the website, with "test" as the name, so Google sees the event at least once.
2. About a day later, go to **Admin > Data display > Events**.
3. Find `generate_lead` and click the star next to it to mark it as a key event.
4. Do the same for `click_call` if you want phone taps counted too. Each tap is someone pressing the number, which doesn't always mean a finished call. With both marked, the Key events totals add calls and forms together, so use the menu at the top of the column to pick one.

## Part 4. Read the reports

Set the date range at the top right first. "Last 28 days" compared with the previous period works well.

### How people find you

**Reports > Acquisition > Traffic acquisition**

| Google's label | What it means |
|---|---|
| Organic Search | Found you in unpaid search results |
| Direct | Typed the address or used a bookmark, or Google couldn't tell |
| Referral | Clicked a link on another website |
| Organic Social | Came from a social media post or profile |
| Paid Search | Clicked one of your search ads |

### Which pages they read

**Reports > Engagement > Pages and screens**

- **Views**: how many times a page was opened.
- **Active users**: how many people opened it.
- **Average engagement time**: how long they were actually looking at it.
- **Key events**: how many requests were sent from that page.

A page with many views and no key events is worth improving. A page with few views and several key events is worth promoting.

### Everything people do

**Reports > Engagement > Events** lists each action by name:

| Event | What happened |
|---|---|
| `page_view` | A page was opened |
| `generate_lead` | A form was sent: quote, service, EV charging, removal, referral, booking, job application, estimate or calculator guide |
| `click_call` | A phone number was tapped |
| `click_email` | An email address was clicked |
| `click_quote_cta` | A link or button to the quote form was clicked |
| `click_book_cta` | A link to the booking page was clicked |
| `click_roof_check` | A link to the solar calculator was clicked |
| `form_start` | Someone began a step-by-step form |
| `form_step` | They finished a step of that form |
| `estimate_step` | They finished a step of the solar calculator |
| `roof_check_result` | The calculator showed them a result |
| `estimate_saved` | They saved their estimate |
| `estimate_pdf` | They downloaded an estimate PDF |
| `payment_start` | They continued to the payment page. This does not mean they paid; check Stripe for that |
| `chat_open` | They opened the chat assistant |
| `chat_question` | They asked it a question |
| `chat_feedback` | They rated an answer |

Google adds a few of its own, such as `session_start`, `first_visit` and `scroll`.

**A useful comparison:** many `form_start` events and few `generate_lead` events means people begin a form and give up.

## Part 5. See where each customer came from

Google Analytics shows totals, never names. For one customer, look at their form submission, in the notification email or in Netlify under **Forms**. These details are added to every submission:

| Field | What it tells you |
|---|---|
| `landing-page` | The first page they ever saw on the site |
| `converting-page` | The page where they sent the form |
| `referrer` | The website that sent them. "(direct)" means none was recorded |
| `pages-viewed` | The pages they opened during this visit |
| `utm-source`, `utm-medium`, `utm-campaign` | The ad, email or post they clicked, if you used a tagged link |

This works without Google Analytics.

### Tagged links

Add a tag to links you share, so you know which ones work. For example, for a postcard QR code:

```
https://4asolar.com/request-a-quote?utm_source=postcard&utm_medium=print&utm_campaign=spring
```

Use lowercase words and no spaces, and change the three values for each campaign.

## Part 6. The five-minute monthly check

1. **Traffic acquisition:** are visits up or down, and which source changed most?
2. **Pages and screens:** what are the top five pages?
3. **Key events column:** how many requests came in, and from which pages?
4. **Events:** compare `form_start` with `generate_lead`.
5. **Form emails:** look at `landing-page` and `referrer` on that month's best customers.

Write down visitors, calls and requests each month. The trend matters more than any single number.

## Good to know

- Numbers are always a little low, because some visitors block analytics.
- Your own visits count too.
- The website removes invoice numbers and payment amounts from page addresses before anything goes to Google.
- Google renames menus from time to time. If one has moved, use the search box at the top of Google Analytics.
