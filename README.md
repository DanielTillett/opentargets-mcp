# Unofficial Open Targets MCP server

Search for targets and diseases, then inspect the associations that Open Targets reports.

Use the returned target or disease ID for a detail request. A search term and a record ID are different inputs.

## Connect a client

Use Node.js 26 or later. Run these commands in the repository directory.

```sh
npm ci
npm run build
```

Replace `/absolute/path/to` with the directory that contains your checkout. Add this entry to your client’s Model Context Protocol (MCP) configuration. The client starts the server over standard input and output.

```json
{
  "mcpServers": {
    "opentargets": {
      "command": "node",
      "args": [
        "/absolute/path/to/opentargets-mcp/build/index.js"
      ]
    }
  }
}
```

## Try a request

Select `opentargets_info` in your MCP client. Pass this JSON as the tool arguments.

```json
{
  "method": "search_targets",
  "query": "HBB",
  "size": 1
}
```

## Use with BioClaw

Set `OPENTARGETS_MCP_SERVER_PATH` in BioClaw’s `.env` to the absolute path of this checkout. Run `npm run test:drug-regulatory` from BioClaw to check the [whole suite](https://github.com/DanielTillett/bioclaw/blob/main/docs/servers.md). Prepare the other servers in the suite first.

## Operation reference

The server exposes 1 tool and 6 operations.

### `opentargets_info`

Pass one of these values in `method`. Use `tools/list` to check the input schema. Each row shows the other fields in one example request. A dash means the example used only `method`.

| Method | Example fields |
| --- | --- |
| `search_targets` | `query`, `size` |
| `search_diseases` | `query`, `size` |
| `get_target_disease_associations` | `targetId`, `size` |
| `get_disease_targets_summary` | `diseaseId`, `size` |
| `get_target_details` | `id` |
| `get_disease_details` | `id` |

## Parameters for `opentargets_info`

Single unified tool with 6 methods via the `method` parameter:

### `search_targets`
Search genes by symbol, name, or description.
```json
{ "method": "search_targets", "query": "BRCA1", "size": 10 }
```

### `search_diseases`
Search diseases by name or synonym.
```json
{ "method": "search_diseases", "query": "breast cancer", "size": 10 }
```

### `get_target_disease_associations`
Get associations with evidence scores. Provide either `targetId` or `diseaseId`.
```json
{ "method": "get_target_disease_associations", "targetId": "ENSG00000012048", "size": 10 }
```
```json
{ "method": "get_target_disease_associations", "diseaseId": "EFO_0000305", "size": 10 }
```

### `get_disease_targets_summary`
Get prioritized therapeutic targets for a disease.
```json
{ "method": "get_disease_targets_summary", "diseaseId": "EFO_0000305", "size": 20 }
```

### `get_target_details`
Comprehensive gene/protein information.
```json
{ "method": "get_target_details", "id": "ENSG00000012048" }
```

### `get_disease_details`
Comprehensive disease information.
```json
{ "method": "get_disease_details", "id": "EFO_0000305" }
```

## Identifiers

- **Targets**: Ensembl gene IDs (e.g., `ENSG00000012048` for BRCA1)
- **Diseases**: EFO IDs (e.g., `EFO_0000305` for breast cancer)
- **Drugs**: ChEMBL IDs (e.g., `CHEMBL1234`)

## API

- **Endpoint**: `https://api.platform.opentargets.org/api/v4/graphql`
- **Version**: Open Targets v25.0.1
- **Authentication**: None required
