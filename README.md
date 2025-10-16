## Installation
```
npm install git+ssh://git@github.com:boehmi1988/random-reminders-shared.git
```

or with another branch

```
npm install git+ssh://git@github.com:boehmi1988/random-reminders-shared.git#branch-name
```

## Code changes

Make your changes in the `src` folder and run

```
npm run build
```

then commit and push your changes.

```
git add .
git commit -m "your commit message"
git push
```

in your target project you can then update to the latest version with

```
npm update random-reminders-shared
```

## Usage
```
import { Reminder, buildReminderSchema } from 'random-reminders-shared';
```