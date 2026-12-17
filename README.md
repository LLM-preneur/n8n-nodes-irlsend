# n8n-nodes-irlsend

An [n8n](https://n8n.io) community node for [IRLsend](https://irlsend.com): send real letters (First-Class, Certified
with USPS tracking, Registered), faxes to US and Canada numbers, and postcards with your own design, from any workflow.
Orders are paid from your IRLsend prepaid balance at the same prices as irlsend.com.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Examples](#examples) ·
[Resources](#resources)

## Installation

In n8n, open **Settings > Community Nodes > Install** and enter `n8n-nodes-irlsend`. See the
[community nodes guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. Sign in at [irlsend.com/account/api](https://irlsend.com/account/api/) and create a key.
   - A **test key** (`irl_test_...`) prints and dials nothing and comes with $25 of play money. Use it to build.
   - A **live key** (`irl_live_...`) sends real mail and faxes from your balance. Add funds on the same page.
2. In n8n, create an **IRLsend API** credential and paste the key.

## Operations

| Resource | Operation | What it does |
|---|---|---|
| Letter | Send | Prints and mails a letter. Choose First-Class, Certified, Certified with return receipt or Registered; color, double-sided and a return envelope are optional. |
| Fax | Send | Faxes a PDF, JPG or PNG from a binary field, or typed text, with an optional cover sheet. |
| Postcard | Create Design | Saves a design: a front image, and a back image or a message with fields like `{{first_name}}`. |
| Postcard | Send | Mails a saved design to one recipient, with the fields filled in. |
| Order | Get / Get Many | Status, price, USPS tracking number and expected delivery. |
| Account | Get Balance | Your balance in cents. |

Addresses: name, street, city, and state and ZIP for the US. For a letter or a 4x6 postcard abroad, add the country.

## Examples

- **Late rent notices by certified mail**: a Schedule trigger, a Google Sheets row per late tenant, then IRLsend
  Letter > Send with mail class Certified. The order's `tracking_number` goes back to the sheet.
- **Fax a signed form**: a Gmail trigger with an attachment, then IRLsend Fax > Send with the binary field `attachment_0`.
- **Thank-you postcards**: a CRM "deal won" trigger, then IRLsend Postcard > Send with your saved design and
  `first_name` filled in.

## Compatibility

Tested with n8n 1.x and Node.js 22.

## Resources

- [IRLsend API docs](https://irlsend.com/developers/)
- [Prices](https://irlsend.com/api/v1/prices)
- [Terms](https://irlsend.com/terms/)
- Support: aeos@vela.partners

## License

[MIT](LICENSE.md)
