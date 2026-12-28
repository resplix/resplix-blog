# Resplix Blog

![Resplix](assets/resplix-logo.png)

Technical writing and company essays from Resplix. Posts are Markdown with YAML frontmatter so they can be rendered by the marketing site or another static site generator.

## Editorial status

The first eight posts preserve the wording and displayed date of the legacy marketing-site articles. They are rendered from MDX through React, including reusable `HistoricalNote`, `ArticleLead`, `Quote`, `ComparisonGrid`, and `InfoCard` components. Their `status` is `historical` so readers can distinguish their original claims from current implementation documentation.

When a historical post is revised, keep the original text and date in its history and record the revision in `updatedAt`. Link current implementation details to the product docs and source repositories.

## Posts

- [Zero-Trust Architecture: Securing the Backup Pipeline](posts/security-architecture.mdx)
- [Mastering the Hash](posts/hashing-masterclass.mdx)
- [The Engineering Rosetta Stone](posts/engineering-rosetta-stone.mdx)
- [Distributed Consensus](posts/distributed-consensus.mdx)
- [B2B API Strategy](posts/b2b-api-strategy.mdx)
- [The Vision Manifesto](posts/vision-manifesto.mdx)
- [The Economics of Data Movement](posts/economics-of-data-movement.mdx)
- [From Backup to Data Lake Pipeline](posts/data-lake-pipeline.mdx)

## License

Blog prose is licensed under [CC BY 4.0](LICENSE). Any code sample in a post is covered by the same license unless the post says otherwise.

The intended public repository is `https://github.com/resplix/resplix-blog`. This repository stores the canonical MDX and builds the static blog served at `https://blog.resplix.com`.
