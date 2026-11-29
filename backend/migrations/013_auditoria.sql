-- Perfil de Auditor (exclusivo para ADMIN) e trilha completa de auditoria
ALTER TABLE usuarios
  ADD COLUMN is_auditor TINYINT(1) NOT NULL DEFAULT 0 AFTER perfil;

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT NOT NULL AUTO_INCREMENT,
  acao VARCHAR(40) NOT NULL,
  entidade VARCHAR(60) NOT NULL,
  entidade_id VARCHAR(60) NULL,
  ator_id INT NULL,
  ator_nome VARCHAR(120) NULL,
  ator_email VARCHAR(180) NULL,
  detalhes JSON NULL,
  ip VARCHAR(64) NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_criado (criado_em),
  KEY idx_audit_entidade (entidade, acao),
  KEY idx_audit_ator (ator_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
