# Resplix Blog

![Resplix](assets/resplix-logo.png)

Technical writing and company essays from Resplix. Posts are Markdown with YAML frontmatter so they can be rendered by the marketing site or another static site generator.

## Editorial status

The first eight posts were migrated from the legacy marketing-site documentation route. Their original displayed date is preserved as `originalDate: 2026-01-10`. They are drafts until technical claims are checked against the current source repositories. In particular, the security and consensus posts describe historical design ideas and must not be read as a statement of current deployed architecture.

The `status` field must be changed to `published` only after review. The date a post is reviewed or revised belongs in `updatedAt`; do not replace its original date.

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

The intended public repository is `https://github.com/resplix/resplix-blog`. This repository stores the canonical MDX; the marketing site links to these source posts until a dedicated blog renderer is deployed.
