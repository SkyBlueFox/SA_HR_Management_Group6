CREATE TABLE Users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('employee','hr','lead') NOT NULL DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE Department (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(50) NULL UNIQUE,
  lead_name VARCHAR(50),
  lead_id INT NULL,
  FOREIGN KEY (lead_id) REFERENCES Users(user_id) 
    ON DELETE SET NULL
    ON UPDATE CASCADE
);


CREATE TABLE Attachment (
  attachment_id INT AUTO_INCREMENT PRIMARY KEY,
  meta JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE Employee (
  employee_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  emp_number VARCHAR(10),
  position VARCHAR(255),
  phone VARCHAR(20),
  education TEXT NULL,
  skills TEXT NULL,
  start_date DATE NULL,
  status ENUM('pending','active','inactive') NOT NULL DEFAULT 'pending',
  department_id INT NULL,
  attachment_id INT NULL,
  FOREIGN KEY (user_id) REFERENCES Users(user_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (department_id) REFERENCES Department(department_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (attachment_id) REFERENCES Attachment(attachment_id)
   ON DELETE SET NULL ON UPDATE CASCADE
);


CREATE TABLE AuditLog (
  audit_id INT AUTO_INCREMENT PRIMARY KEY,
  entity VARCHAR(50) NOT NULL,           
  action VARCHAR(50) NOT NULL,         
  actor VARCHAR(50) NOT NULL,           
  before_state JSON NULL,                
  after_state JSON NULL,                  
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_id INT NOT NULL,               
  FOREIGN KEY (updated_id) REFERENCES Users(user_id)
);

CREATE TABLE TerminationRecord (
  termination_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  terminated_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES Employee(employee_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE EvalRound (
  round_id        INT AUTO_INCREMENT PRIMARY KEY,
  round_name      VARCHAR(100) NOT NULL,
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  deadline DATE NOT NULL,
  grace INT NOT NULL DEFAULT 0 CHECK (grace >= 0),
  grading_mode ENUM('fixed', 'curve') NOT NULL DEFAULT 'fixed',
  params JSON DEFAULT NULL,
  description     VARCHAR(255) NULL,
  status          ENUM('draft','active','closed') NOT NULL DEFAULT 'draft',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE GradeSchema (
  schema_id      INT AUTO_INCREMENT PRIMARY KEY,
  schema_name    VARCHAR(100) NOT NULL,
  description    VARCHAR(255) NULL,
  version        VARCHAR(20) NULL,
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE GradeItem (
  item_id     INT AUTO_INCREMENT PRIMARY KEY,
  schema_id   INT NOT NULL,
  item_name   VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  weight      DECIMAL(5,2) NOT NULL,
  max_score   DECIMAL(5,2) DEFAULT 5.00,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schema_id) REFERENCES GradeSchema(schema_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  UNIQUE (schema_id, item_name)
);

CREATE TABLE Evaluation (
  evaluation_id        INT AUTO_INCREMENT PRIMARY KEY,
  employee_id          INT NOT NULL,
  evaluator_id         INT NULL,
  round_id             INT NOT NULL,
  schema_id            INT NOT NULL,
  subtotal_performance DECIMAL(5,2) DEFAULT 0.00,
  subtotal_behavior    DECIMAL(5,2) DEFAULT 0.00,
  subtotal_attendance  DECIMAL(5,2) DEFAULT 0.00,
  total_score          DECIMAL(5,2) NULL,
  grade                VARCHAR(20) NULL,
  comment              TEXT NULL,
 status ENUM('draft','submitted','calculated','graded','approved') DEFAULT 'draft';
  result_candidate     ENUM('pass','fail','pending') NOT NULL DEFAULT 'pending',
  validation_status    ENUM('pass','fail','pending') NOT NULL DEFAULT 'pending',
  created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES Employee(employee_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  FOREIGN KEY (evaluator_id) REFERENCES Users(user_id)
  ON DELETE SET NULL
  ON UPDATE CASCADE,
  FOREIGN KEY (round_id) REFERENCES EvalRound(round_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  FOREIGN KEY (schema_id) REFERENCES GradeSchema(schema_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  UNIQUE (employee_id, evaluator_id, round_id)
);

CREATE TABLE EvaluationScore (
  score_id      INT AUTO_INCREMENT PRIMARY KEY,
  evaluation_id INT NOT NULL,
  item_id       INT NOT NULL,
  score_value   DECIMAL(5,2),
  weight        DECIMAL(5,2),
  comment       VARCHAR(255),
  FOREIGN KEY (evaluation_id) REFERENCES Evaluation(evaluation_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  FOREIGN KEY (item_id) REFERENCES GradeItem(item_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  UNIQUE (evaluation_id, item_id)
);

CREATE TABLE NotifyLog ( 
  notify_id INT AUTO_INCREMENT PRIMARY KEY,
  round_id INT NULL,
  channel VARCHAR(50),
  recipients VARCHAR(255),
  status ENUM('pending','sent','failed') DEFAULT 'pending',
  event VARCHAR(100),
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (round_id) REFERENCES EvalRound(round_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);



CREATE TABLE Report (
  report_id INT AUTO_INCREMENT PRIMARY KEY, 
  evaluation_id INT NOT NULL,
  attachment_id INT NULL,
  filters JSON NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluation_id) REFERENCES Evaluation(evaluation_id),
  FOREIGN KEY (attachment_id) REFERENCES Attachment(attachment_id),
  UNIQUE (evaluation_id)

);
CREATE TABLE ReadReceipt ( 
  receipt_id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  user_role VARCHAR(50),
  opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES Report(report_id)
);
CREATE TABLE DigitalSignature ( 
  signature_id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  signer_name VARCHAR(100),
  signed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES Report(report_id)
);
CREATE TABLE ShareGrant ( 
  grant_id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  recipient VARCHAR(255),
  scope VARCHAR(100),
  expire_at DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES Report(report_id)

);

CREATE TABLE GradeCutSnapshot (
  snapshot_id INT AUTO_INCREMENT PRIMARY KEY,
  params JSON,
  mode VARCHAR(50),
  author INT,
  ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author) REFERENCES Users(user_id)
);



CREATE TABLE TimeSystem (
  time_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('present','late','absent','leave') NOT NULL,
  check_in TIME NULL,
  check_out TIME NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES Employee(employee_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);
