// Base data model for extracting job information from website
export interface JobData {
    company: string;
    jobTitle: string;
    location?: string;
    jobId: string;
    dateApplied: Date
    jobUrl: string;
}

// model used to talk to different aspects of the app
export interface Message{
    type: string;
    payload: JobData;
    error?: string;
}

// extractor behaviour used to extract job data from the page 
export type Extractor = ()=>JobData


