export type Article = {
  id: string;
  paper_title: string;
  journal_name: string;
  volume_no?: string;
  issue_no?: string;
  year_of_publication: number;
  doi?: string;
  how_to_cite?: string;
};
