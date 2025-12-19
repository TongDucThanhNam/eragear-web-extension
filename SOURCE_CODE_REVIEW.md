# Build Instructions for Eragear Copilot

This document provides specific instructions for Firefox Add-ons reviewers to build the extension from the provided source code to ensure reproducibility.

- **OS**: Ubuntu 24.04 LTS (Noble Numbat)
- **Node**: v22.x
- **NPM**: v10.x

## Steps

1.  **Unzip the source code**:
    Extract the contents of the provided source zip file.

2.  **Install dependencies**:
    Open a terminal in the extracted directory and run:
    ```bash
    npm ci
    ```
    *Note: We use `npm ci` to ensure a clean install based on the lockfile.*

3.  **Build the extension**:
    Run the following command to generate the production build for Firefox:
    ```bash
    npx wxt build -b firefox
    ```

4.  **Locate the output**:
    The built extension (unpacked) will be located in:
    -   `.output/firefox-mv2`

## Notes for Reviewers

-   **Reproducibility**: The build process is deterministic. The output in `.output/firefox-mv2` should match the logic of the submitted XPI/ZIP file.
-   **No Obfuscation**: This project uses standard bundling and minification provided by Vite/WXT. No external obfuscators are used.
-   **Source Files**: All logic is located in the `src/` directory.

Thank you for your review!
