/**
 * ID递增工具函数
 */

/**
 * 递增ID的最后3位数字
 * @param id - 24位ID字符串
 * @returns 递增后的ID
 */
export function incrementIdNum(id: string): string {
  const oldNum = id.substring(21); // 最后3位
  const idNum = parseInt(oldNum, 10) + 1;
  const newNum = String(idNum).padStart(3, '0'); // 保持3位，不足补0
  return id.substring(0, 21) + newNum;
}

/**
 * 递增dept部分（十六进制递增）
 * @param dept - 4位十六进制字符串（索引4-7）
 * @returns 递增后的dept
 */
export function incrementDept(dept: string): string {
  const lastChar = dept.charAt(dept.length - 1);
  const charNum = lastChar.charCodeAt(0);
  let newDept = '';

  // 0-8 或 A-E：直接+1
  if (charNum < 57 || (charNum >= 65 && charNum < 70)) {
    const newLastCharInt = charNum + 1;
    const newLastChar = String.fromCharCode(newLastCharInt);
    newDept = dept.substring(0, 3) + newLastChar;
  } 
  // 9 -> A
  else if (charNum === 57) {
    newDept = dept.substring(0, 3) + 'A';
  } 
  // F -> 进位处理（按照Java代码逻辑：substring(1,2) + deptNum + 0）
  else if (charNum === 70) {
    const thirdChar = dept.substring(2, 3);
    const deptNum = parseInt(thirdChar, 16) + 1;
    // 按照Java代码：dept.substring(1, 2) + deptNum + 0
    newDept = dept.substring(1, 2) + deptNum.toString() + '0';
  } else {
    // 其他情况，保持不变
    newDept = dept;
  }

  return newDept;
}

/**
 * 替换ID中的dept部分
 * @param id - 完整ID
 * @param newDept - 新的dept值
 * @returns 替换后的ID
 */
export function replaceDept(id: string, newDept: string): string {
  return id.substring(0, 4) + newDept + id.substring(8);
}

