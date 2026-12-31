import type {Metadata} from 'next';
import Tutorial from '../../components/tutorial';
import './tutorial.css';
export const metadata:Metadata={title:'튜토리얼 | 랜덤능력체스'};
export default function TutorialPage(){return <Tutorial/>;}
