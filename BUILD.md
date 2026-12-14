# Site build

The site is published as static HTML. Run the shared build step after creating
or generating pages:

```sh
python3 build.py
```

The build step recursively covers published HTML under the repository,
including root, `countries/`, `glossary/`, and `industries/` pages. It is
idempotent and ensures that every page has exactly one Buffsend form-tracking
script in its `<head>`.

To validate the output without changing files:

```sh
python3 build.py --check
```

After editing the English or Chinese glossary data, run
`node glossary/build-index.js` to refresh both HTML directories. CI checks the
generated links with `node glossary/build-index.js --check`. The country maps
read their marker coordinates from the links in each regions page.
