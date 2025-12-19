# Build Instructions for Eragear Copilot

This document provides specific instructions for Firefox Add-ons reviewers to build the extension from the provided source code to ensure reproducibility.

- **OS**: Ubuntu 20.04 LTS or higher    
- **Node**: v22.x or higher
- **Package Manager**: `bun` (v1.0.0 or higher)

## Steps

1.  **Unzip the source code**:
    Extract the contents of the provided source zip file.

2.  **Install dependencies**:
    Open a terminal in the extracted directory and run:
    ```bash
    bun install
    ```
    *Note: We use `bun install` for faster dependency resolution.*

3.  **Build the extension**:
    Run the following command to generate the production build for Firefox:
    ```bash
    bun run build:firefox
    ```

4.  **Locate the output**:
    The built extension (unpacked) will be located in:
    -   `.output/firefox-mv2`

## Notes for Reviewers

-   **Reproducibility**: The build process is deterministic. The output in `.output/firefox-mv2` should match the logic of the submitted XPI/ZIP file.
-   **No Obfuscation**: This project uses standard bundling and minification provided by Vite/WXT. No external obfuscators are used.
-   **Source Files**: All logic is located in the `src/` directory.

Thank you for your review!
