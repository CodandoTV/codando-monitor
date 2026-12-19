class IssueMilestone {
  const IssueMilestone({required this.title, this.dueOn});

  factory IssueMilestone.fromJson(Map<String, dynamic> json) {
    return IssueMilestone(
      title: json['title'] as String? ?? '',
      dueOn: (json['dueOn'] ?? json['due_on']) as String?,
    );
  }

  final String title;
  final String? dueOn;

  Map<String, dynamic> toJson() => {'title': title, 'dueOn': dueOn};
}
