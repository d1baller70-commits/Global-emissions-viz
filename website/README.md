# Deploying to GitHub Pages

This static website is ready to be hosted on GitHub Pages. Follow these steps to make it live.

## Prerequisites
- A [GitHub account](https://github.com/).
- Git installed on your computer.

## Steps

1.  **Create a New Repository**
    - Go to GitHub and create a new repository (e.g., `global-emissions-viz`).
    - Make sure it's **Public** (required for free GitHub Pages).
    - Do *not* initialize with a README (we have one).

2.  **Upload Files**
    - Open your terminal (PowerShell or Git Bash).
    - Navigate to the `website` directory:
      ```powershell
      cd "C:\Users\OMSA2\.gemini\antigravity\scratch\website"
      ```
    - Initialize Git and push:
      ```bash
      git init
      git add .
      git commit -m "Initial commit of visualization website"
      git branch -M main
      git remote add origin https://github.com/YOUR_USERNAME/global-emissions-viz.git
      git push -u origin main
      ```
      *(Replace `YOUR_USERNAME` and `global-emissions-viz` with your actual details)*

3.  **Enable GitHub Pages**
    - Go to your repository **Settings** on GitHub.
    - Click **Pages** in the left sidebar.
    - Under **Branch**, select `main` and `/ (root)`.
    - Click **Save**.

4.  **View Your Site**
    - After a minute, your link will appear at the top of the Pages settings (e.g., `https://yourusername.github.io/global-emissions-viz/`).
    - Click it to see your interactive visualization and chatbot live!
