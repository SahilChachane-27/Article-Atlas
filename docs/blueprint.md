# **App Name**: Article Atlas

## Core Features:

- Public Article Search Interface: A Google-style search interface allowing public users to search articles by title, journal, DOI, and potentially 'how to cite' text, with advanced filtering options by year and journal, and paginated results.
- Admin User Authentication: Secure login system for admin users to access and manage the article database.
- Individual Article Management: Admin interface for adding new articles, editing existing article details, and deleting articles via a structured input form.
- Bulk Article Upload: Admin functionality to upload and process article data from an Excel file for efficient bulk insertion or updates to the article database.
- AI-Powered Citation Tool: A generative AI tool that automatically suggests or generates a formatted 'how to cite' string based on the available metadata (title, journal, volume, issue, year, DOI) for an article.
- Copy Citation Functionality: A small button for each search result that allows users to easily copy the 'how_to_cite' string to their clipboard.
- Relational Database Management: Storage and retrieval of article data (paper_title, journal_name, volume_no, issue_no, year_of_publication, doi, how_to_cite) in a relational database, optimized for search and filtering.

## Style Guidelines:

- Color scheme: Light. Primary color: A deep, professional blue (#335F99) for headings and interactive elements, representing stability and expertise. Background color: A light, serene off-white with a hint of blue (#ECF0F5), providing a clean canvas. Accent color: A vibrant, clear purple (#6633CC) for key call-to-action buttons and highlighted information.
- All text will use 'Inter', a grotesque-style sans-serif font, for its modern, objective, and highly readable characteristics, suitable for both headlines and extended body text in a research-focused application.
- Clean, line-based icons that clearly communicate their function. For the search functionality, use a magnifying glass icon. For the copy citation feature, use a clipboard icon.
- The public search page features a centered layout with a prominent search input field. Search results will be displayed in a clean, card-like format with clear separation for each article. The admin interface will prioritize a structured, forms-based layout for data entry and management.
- Subtle, non-distracting animations for loading states, search result transitions, and button interactions to enhance user feedback and perceived performance.