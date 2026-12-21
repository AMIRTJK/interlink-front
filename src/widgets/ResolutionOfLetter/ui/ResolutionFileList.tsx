import { FileTextOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import { Tooltip } from '@shared/ui';

interface IProps {
    files: any[];
    onRemove: (id: number) => void;
    isAllowed: boolean;
}

export const ResolutionFileList: React.FC<IProps> = ({ files, onRemove, isAllowed }) => {
    if (!files || files.length === 0) return null;

    return (
        <div className="resolution__files-list">
            {files.map((file) => (
                <div key={file.id} className="resolution__file-card">
                    <div className="resolution__file-info">
                        <FileTextOutlined style={{ color: 'var(--th-accent-600)', fontSize: '20px' }} />
                        <Tooltip title={file.original_name}>
                            <a 
                                href={file.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="resolution__file-name"
                            >
                                {file.original_name}
                            </a>
                        </Tooltip>
                    </div>
                    <div className="resolution__file-actions">
                        <Tooltip title="Скачать">
                            <a
                                href={file.url}
                                download={file.original_name}
                                aria-label="Скачать файл"
                                className="resolution__file-download"
                            >
                                <DownloadOutlined />
                            </a>
                        </Tooltip>
                        {isAllowed && (
                            <Tooltip title="Удалить">
                                <button
                                    type="button"
                                    aria-label="Удалить файл"
                                    className="resolution__file-remove"
                                    onClick={() => onRemove(file.id)}
                                >
                                    <PlusOutlined style={{ transform: 'rotate(45deg)', fontSize: '14px' }} />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};
