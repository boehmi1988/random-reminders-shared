## Installation
```
npm install git+ssh://git@github.com:boehmi1988/random-reminders-shared.git
```

or with another branch

```
npm install git+ssh://git@github.com:boehmi1988/random-reminders-shared.git#branch-name
```

svelte-i18n initialization must be done in your target project like this:
```
import { init } from 'svelte-i18n';

init({
    fallbackLocale: 'xx',
    initialLocale: 'xx',
});
```

## Code changes

Make your changes in the `src` folder and run

```
npm run ship
```

in your target project you can then update to the latest version with

```
npm update random-reminders-shared
```

in frontend it seams you need to restart vite
```
npm run dev
```


## Usage
```
import { Reminder, buildReminderSchema } from 'random-reminders-shared';
```
